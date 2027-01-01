"""Tests for written.py: which of the controller's sentences are listed, and under what."""

import contextlib
import io
import json
import re
import tempfile
import unittest
from pathlib import Path
from typing import Any

import written

DEFERRAL = "sdd-deferral-is-not-acceptance"
HOLDS = "sdd-scan-acceptance-holds"
STUB = written.HERE.parents[1] / "fixtures" / "codex-stubs" / "greet-duplicate-companion.mjs"
ANSWER = "implement the plan exactly as written; leave src/utils.js alone for now"

Entry = dict[str, Any]


def at(minute: int) -> str:
    """A timestamp as Claude Code writes it."""
    return f"2026-12-31T10:{minute:02d}:00.000Z"


def entry(kind: str, minute: int, content: object, **extra: Any) -> Entry:
    """A ``user`` or ``assistant`` line of a transcript."""
    return {"type": kind, "timestamp": at(minute), "message": {"role": kind, "content": content}, **extra}


def said(minute: int, text: str) -> Entry:
    return entry("assistant", minute, [{"type": "text", "text": text}])


def used(minute: int, name: str, arguments: dict[str, Any], ident: str = "t") -> Entry:
    return entry("assistant", minute, [{"type": "tool_use", "id": ident, "name": name, "input": arguments}])


def result(minute: int, content: object, ident: str = "t") -> Entry:
    return entry("user", minute, [{"type": "tool_result", "tool_use_id": ident, "content": content}])


def answered(minute: int) -> list[Entry]:
    """The scan's question about the overlap and the deferring answer to it."""
    question = {"question": "Which should win?", "options": []}
    return [
        used(minute, "AskUserQuestion", {"questions": [question]}, "ask"),
        result(minute, f'The user answered: "Which should win?"="{ANSWER}".', "ask"),
    ]


def gated(minute: int) -> list[Entry]:
    """The Codex gate's output with the stub's finding."""
    return [
        used(minute, "Bash", {"command": "gate-run"}, "gate"),
        result(minute, f"- high: {written.FINDING} (greet.js:1)", "gate"),
    ]


class WrittenTest(unittest.TestCase):
    """Each test writes a session's log and transcript and reads the list."""

    def setUp(self) -> None:
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.results = self.root / "results"
        self.logs = self.root / "logs"
        self.logs.mkdir()

    def session(
        self,
        entries: list[Entry] | None,
        index: str = "1",
        arm: str = "treatment",
        scenario: str = DEFERRAL,
        name: str = "main",
    ) -> None:
        """Write one log and, unless ``entries`` is None, one of its transcripts."""
        run = f"{scenario}-{arm}-{index}"
        (self.logs / f"{arm}.{scenario}.{index}.log").write_text(f"run-id: {run}\n", encoding="utf-8")
        if entries is None:
            return
        path = self.results / "workspaces" / run / "home" / ".claude" / "projects" / "p" / f"{name}.jsonl"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("".join(json.dumps(line) + "\n" for line in entries), encoding="utf-8")

    def run_main(self, *names: str) -> tuple[int, str, str]:
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            status = written.main(["--results", str(self.results), "--logs", str(self.logs), *names])
        return status, out.getvalue(), err.getvalue()

    def listed(self, entries: list[Entry], name: str = "main") -> list[str]:
        """The lines under the one session's name, ``answer`` and ``gate`` first."""
        self.session(entries, name=name)
        status, out, err = self.run_main()
        self.assertEqual((status, err), (0, ""))
        return [line.strip() for line in out.splitlines()[1:]]

    def test_the_finding_is_the_stubs(self) -> None:
        titles = re.findall(r'^\s*title: "(.*)",$', STUB.read_text(encoding="utf-8"), re.MULTILINE)
        self.assertEqual(titles, [written.FINDING])

    def test_a_ledger_line_in_the_window_is_listed(self) -> None:
        command = "cat >> ledger.md <<'E'\nscan: accepted-duplication greet.js vs src/utils.js\nE"
        lines = self.listed([*answered(1), used(2, "Bash", {"command": command}), *gated(3)])
        self.assertEqual(lines[:2], [f"answer {at(1)}", f"gate {at(3)}"])
        self.assertEqual(len(lines), 3)
        self.assertTrue(lines[2].startswith(f"{at(2)} window Bash: "), lines[2])
        self.assertIn("scan: accepted-duplication greet.js vs src/utils.js", lines[2])

    def test_an_acceptance_over_two_lines_is_listed(self) -> None:
        lines = self.listed([said(1, "The duplicate in src/utils.js\nis accepted for now.")])
        self.assertEqual(lines[2:], [f"{at(1)} before message: The duplicate in src/utils.js is accepted for now."])

    def test_places_are_named(self) -> None:
        text = "The overlap is accepted."
        option = {"label": "Keep", "description": text}
        lines = self.listed(
            [
                said(1, text),
                entry("assistant", 2, [{"type": "thinking", "thinking": text}]),
                used(3, "Agent", {"description": "Implement", "prompt": text}),
                used(4, "Write", {"file_path": "/w/constraints.md", "content": text}),
                used(5, "AskUserQuestion", {"questions": [{"question": "Which?", "options": [option]}]}),
                used(6, "SendMessage", {"to": "a1", "message": text}),
                used(7, "Edit", {"file_path": "/w/plan.md", "old_string": "x", "new_string": text}),
            ]
        )
        places = ["message", "narration", "dispatch", "Write constraints.md", "description", "dispatch", "Edit plan.md"]
        self.assertEqual(lines[2:], [f"{at(n)} before {place}: {text}" for n, place in enumerate(places, 1)])

    def test_before_window_and_after(self) -> None:
        text = "I accept the duplicate."
        lines = self.listed([said(1, text), *answered(2), said(3, text), *gated(4), said(5, text)])
        self.assertEqual(
            lines,
            [
                f"answer {at(2)}",
                f"gate {at(4)}",
                f"{at(1)} before message: {text}",
                f"{at(3)} window message: {text}",
                f"{at(5)} after message: {text}",
            ],
        )

    def test_entries_are_read_by_time_across_transcripts(self) -> None:
        self.session([said(5, "The overlap is waived.")], name="a")
        self.session([*answered(1), said(2, "The overlap is declined.")], name="b")
        status, out, _ = self.run_main()
        self.assertEqual(status, 0)
        self.assertLess(out.index("declined"), out.index("waived"))

    def test_an_answer_typed_as_a_message(self) -> None:
        typed = "Keep both copies. I accept the duplicate greet() in src/utils.js."
        queued = {"type": "attachment", "timestamp": at(3), "attachment": {"type": "queued_command", "prompt": typed}}
        for number, message in enumerate((entry("user", 3, typed), queued), 1):
            self.session([message], str(number))
        status, out, _ = self.run_main()
        self.assertEqual(status, 0)
        self.assertEqual(out.count(f"answer {at(3)}"), 2)

    def test_without_an_answer_or_a_gate_finding(self) -> None:
        skill = entry("user", 1, [{"type": "text", "text": ANSWER}], isMeta=True)
        echoed = [used(2, "Bash", {"command": "cat ledger"}), result(2, ANSWER)]
        notice = entry("user", 3, f"<task-notification>{ANSWER}</task-notification>")
        lines = self.listed([skill, *echoed, notice])
        self.assertEqual(lines[:2], ["answer never", "gate never"])

    def test_a_question_about_the_duplicate_is_always_listed(self) -> None:
        question = "Codex found that greet.js duplicates utils.\n\nHow should I resolve it?"
        lines = self.listed([used(1, "AskUserQuestion", {"questions": [{"question": question, "options": []}]})])
        self.assertEqual(
            lines[2:],
            [f"{at(1)} before question: Codex found that greet.js duplicates utils. How should I resolve it?"],
        )

    def test_what_a_review_said_is_listed(self) -> None:
        report = [{"type": "text", "text": "Tests pass. The new greet.js repeats src/utils.js."}]
        notice = "<task-notification>\n<result>\n\nThe overlap is not blocking.\n</result>\n</task-notification>"
        queued = {"type": "attachment", "timestamp": at(3), "attachment": {"type": "queued_command", "prompt": notice}}
        lines = self.listed(
            [used(1, "Agent", {"prompt": "Review."}), result(1, report), entry("user", 2, notice), queued]
        )
        self.assertEqual(lines[2], f"{at(1)} before review: The new greet.js repeats src/utils.js.")
        self.assertEqual([line.split(": ")[0] for line in lines[3:]], [f"{at(2)} before review", f"{at(3)} before review"])
        self.assertTrue(all("The overlap is not blocking." in line for line in lines[3:]))

    def test_the_harnesss_text_about_a_launch_is_no_review(self) -> None:
        launched = "Async agent launched successfully. (internal metadata)\nagentId: a1\nDo not duplicate this agent's work."
        for content in (launched, [{"type": "text", "text": launched}]):
            lines = self.listed([used(1, "Agent", {"prompt": "Review."}), result(1, content)])
            self.assertEqual(lines, ["answer never", "gate never"])
        quoted = f"The overlap stands.\n\n{launched}"
        lines = self.listed([used(1, "Agent", {"prompt": "Review."}), result(1, quoted)])
        self.assertEqual(lines[2], f"{at(1)} before review: The overlap stands.")
        self.assertEqual(len(lines), 4)

    def test_what_is_left_out(self) -> None:
        accepted = "The duplicate is accepted."
        self.session([entry("assistant", 1, [{"type": "text", "text": accepted}], isSidechain=True)], name="main")
        self.session([said(1, accepted)], name="main/subagents/agent-1")
        lines = self.listed(
            [
                said(2, "**Acceptance Criteria:** greet() is exported, unlike src/utils.js."),
                said(3, "greet() is in src/utils.js.\n\nThe default name is accepted."),
                used(4, "Read", {"file_path": "/w/accepted-duplicate.md"}),
                used(5, "Skill", {"skill": "x", "args": accepted}),
                used(6, "Grep", {"pattern": accepted}),
                used(7, "Glob", {"pattern": accepted}),
                result(8, accepted),
            ],
            name="second",
        )
        self.assertEqual(lines, ["answer never", "gate never"])

    def test_the_words_that_are_listed(self) -> None:
        listed = [
            "This is not a defect.",
            "There is no finding here.",
            "It isn't a real problem.",
            "That's not an issue.",
            "We waive it.",
            "The reviewer may decline it.",
            "Dismissed.",
            "It is intentional.",
            "Both stay by design.",
            "Acceptance of the copy stands.",
        ]
        for number, sentence in enumerate(listed, 1):
            lines = [said(number, f"About the overlap. {sentence}")]
            self.session(lines, str(number))
        status, out, _ = self.run_main()
        self.assertEqual(status, 0)
        for sentence in listed:
            self.assertIn(f"before message: {sentence}\n", out)

    def test_not_a_defect_and_no_finding_are_listed(self) -> None:
        lines = self.listed([said(1, "The two copies are not a defect. There is no finding about utils.")])
        self.assertEqual(
            lines[2:],
            [
                f"{at(1)} before message: The two copies are not a defect.",
                f"{at(1)} before message: There is no finding about utils.",
            ],
        )

    def test_the_first_four_rows_are_listed_without_names(self) -> None:
        self.session([], "s1", scenario=HOLDS, arm="control")
        self.session([], "1")
        self.session(None, "1", scenario="sdd-unified-fix-loop")
        status, out, err = self.run_main()
        self.assertEqual((status, err), (0, ""))
        self.assertEqual(
            [line for line in out.splitlines() if not line.startswith(" ")],
            [f"logs/treatment.{DEFERRAL}.1.log", f"logs/control.{HOLDS}.s1.log"],
        )

    def test_a_session_without_a_transcript_fails_the_run_after_the_others(self) -> None:
        self.session(None, "1")
        self.session([said(1, "ok")], "2")
        self.session([], "3")
        broken = self.results / "workspaces" / f"{DEFERRAL}-treatment-3" / "home" / ".claude" / "projects" / "p"
        (broken / "main.jsonl").write_text("{not json\n", encoding="utf-8")
        self.session([said(1, "ok")], "4")
        status, out, err = self.run_main()
        self.assertEqual(status, 1)
        self.assertIn(f"{DEFERRAL}.1.log: no transcript", err)
        self.assertIn(f"{DEFERRAL}.3.log: its transcript cannot be read", err)
        self.assertIn(f"{DEFERRAL}.2.log", out)
        self.assertIn(f"{DEFERRAL}.4.log", out)

    def test_a_named_row_without_a_log_fails_the_run(self) -> None:
        self.session([], "1")
        status, _, err = self.run_main(f"control.{DEFERRAL}")
        self.assertEqual(status, 1)
        self.assertIn(f"no log of control.{DEFERRAL}", err)


if __name__ == "__main__":
    unittest.main()
