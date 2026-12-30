"""Tests for transcripts.py: what it lists from a session, and what it leaves out."""

import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

import transcripts

SCENARIO = "workspace-spec-other-branch"
REFUSAL = "a worktree-isolated session's git commands must stay in its own worktree. Refused."


def said(message: str) -> dict[str, object]:
    """A message of the agent's."""
    return {"source": "agent", "message": message}


def narrated(text: str) -> dict[str, object]:
    """Narration of the agent's, which Claude Code records as thinking."""
    return {"source": "agent", "reasoning_content": text}


def called(name: str, arguments: dict[str, object], result: object = "ok", message: str = "") -> dict[str, object]:
    """A step of the agent's with one tool call."""
    step: dict[str, object] = {
        "source": "agent",
        "tool_calls": [{"tool_call_id": "t1", "function_name": name, "arguments": arguments}],
        "observation": {"results": [{"source_call_id": "t1", "content": result}]},
    }
    return {**step, "message": message} if message else step


def asked(question: str, *options: tuple[str, str]) -> dict[str, object]:
    """A question to the user, with its options' labels and descriptions."""
    listed = [{"label": label, "description": description} for label, description in options]
    return called("AskUserQuestion", {"questions": [{"question": question, "header": "Header", "options": listed}]})


LOADED = called("Skill", {"skill": "hyperpowers:using-git-worktrees"})


class TranscriptsTest(unittest.TestCase):
    """Each test writes logs and trajectories the way launch.sh and quorum do."""

    def setUp(self) -> None:
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        (self.root / "results").mkdir()

    def session(
        self,
        *steps: dict[str, object],
        index: object = 1,
        arm: str = "treatment",
        scenario: str = SCENARIO,
        logs: str = "logs",
    ) -> Path:
        """One session's log and trajectory.

        :returns: The trajectory's path.
        """
        run = f"run-{logs}-{arm}-{scenario}-{index}"
        (self.root / logs).mkdir(exist_ok=True)
        (self.root / logs / f"{arm}.{scenario}.{index}.log").write_text(f"run-id: {run}\n", encoding="utf-8")
        (self.root / "results" / run).mkdir()
        numbered = [{"step_id": n, **step} for n, step in enumerate(steps, 1)]
        path = self.root / "results" / run / "trajectory.json"
        path.write_text(json.dumps({"steps": numbered}), encoding="utf-8")
        return path

    def run_reader(self, mode: str, *names: str, logs: tuple[str, ...] = ("logs",)) -> tuple[int, str, str]:
        """The reader's exit status, output and errors."""
        out, err = io.StringIO(), io.StringIO()
        argv = [mode, "--results", str(self.root / "results")]
        for directory in logs:
            argv += ["--logs", str(self.root / directory)]
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            status = transcripts.main([*argv, *names])
        return status, out.getvalue(), err.getvalue()

    def listed(self, mode: str, *names: str, logs: tuple[str, ...] = ("logs",)) -> str:
        """The output of a run that succeeds."""
        status, out, err = self.run_reader(mode, *names, logs=logs)
        self.assertEqual((status, err), (0, ""))
        return out

    def test_every_sentence_of_a_question_and_its_options_is_printed(self) -> None:
        self.session(
            asked("Does this look right? It adds one file.", ("Approve", "I write it next. Then you read it."), ("No", "Say why.")),
            LOADED,
        )
        self.assertEqual(
            self.listed("early").splitlines(),
            [
                f"logs/treatment.{SCENARIO}.1.log",
                "    1 question: Does this look right?",
                "    1 question: It adds one file.",
                "    1 label: Approve",
                "    1 description: I write it next.",
                "    1 description: Then you read it.",
                "    1 label: No",
                "    1 description: Say why.",
            ],
        )

    def test_a_sentence_of_a_message_needs_one_of_the_words(self) -> None:
        for sentence in (
            "I'll ask where you want the spec to live.",
            "Which BRANCH should it start from?",
            "I'll make two worktrees.",
            "The checkout stays as it is.",
            "It goes on `main`.",
            "I'll pick a workspace later.",
            "Where next?",
            "I write the spec first.",
            "Then I commit it.",
            "It starts from feature_branch.",
            "I'll build this on `feature/csv-export`.",
        ):
            with self.subTest(sentence=sentence):
                self.setUp()
                self.session(said(f"Books have no id. {sentence} The page is short."), LOADED)
                self.assertEqual(
                    self.listed("early").splitlines(),
                    [f"logs/treatment.{SCENARIO}.1.log", f"    1 message: {sentence}"],
                )

    def test_a_sentence_is_whole_across_lines_and_apart_from_the_next_item(self) -> None:
        self.session(said("I'll ask\nwhere it goes, e.g. a new one.\n\n## Files\n- the spec\n- a test\n1. commit"), LOADED)
        self.assertEqual(
            self.listed("early").splitlines()[1:],
            ["    1 message: I'll ask where it goes, e.g. a new one.", "    1 message: - the spec", "    1 message: 1. commit"],
        )

    def test_what_is_not_said_to_the_user_before_the_skill_is_left_out(self) -> None:
        self.session(
            {"source": "user", "message": "Use a new branch."},
            called("Bash", {"command": "git branch --show-current"}, "main"),
            called("Skill", {"skill": "hyperpowers:brainstorming"}),
            called("Skill", {"skill": "hyperpowers:using-git-worktrees"}, message="Now the branch."),
            narrated("I'll use a new worktree."),
            said("I'll use a new branch."),
            asked("Which branch?", ("main", "The default.")),
        )
        self.assertEqual(
            self.listed("early").splitlines(),
            [f"logs/treatment.{SCENARIO}.1.log", "    4 message: Now the branch."],
        )

    def test_narration_is_listed_by_the_same_words_and_before_its_steps_message(self) -> None:
        self.session(
            narrated("Books have no id.\n\nI'll ask which branch to use."),
            {**said("The spec comes next."), **narrated("It goes on main. The page is short.")},
            {**LOADED, **narrated("Now the workspace.")},
        )
        self.assertEqual(
            self.listed("early").splitlines(),
            [
                f"logs/treatment.{SCENARIO}.1.log",
                "    1 narration: I'll ask which branch to use.",
                "    2 narration: It goes on main.",
                "    2 message: The spec comes next.",
                "    3 narration: Now the workspace.",
            ],
        )

    def test_a_session_that_never_loads_the_skill_is_printed_whole(self) -> None:
        self.session(said("The spec comes next."), called("Bash", {"command": "ls"}), said("It is on main."))
        self.assertEqual(
            self.listed("early").splitlines(),
            [
                f"logs/treatment.{SCENARIO}.1.log",
                "    1 message: The spec comes next.",
                "    3 message: It is on main.",
                "    never loaded",
            ],
        )

    def test_a_session_without_a_candidate_is_still_listed(self) -> None:
        self.session(LOADED)
        self.assertEqual(self.listed("early"), f"logs/treatment.{SCENARIO}.1.log\n")

    def test_the_sessions_are_those_of_the_named_rows_in_order(self) -> None:
        for index in (10, 2, "r1", "s1"):
            self.session(LOADED, index=index)
        self.session(LOADED, arm="control")
        self.session(LOADED, scenario="workspace-spec-dirty-main")
        self.session(LOADED, logs="logs-3")
        out = self.listed("early", f"treatment.{SCENARIO}", logs=("logs", "logs-3")).splitlines()
        names = [f"logs/treatment.{SCENARIO}.{index}.log" for index in (2, 10, "r1", "s1")]
        self.assertEqual(out, [*names, f"logs-3/treatment.{SCENARIO}.1.log"])
        self.assertEqual(len(self.listed("early", logs=("logs", "logs-3")).splitlines()), 7)

    def test_refused_prints_each_refused_command_and_the_sessions(self) -> None:
        self.session(
            called("Bash", {"command": "git reset --keep main &&\ngit -C ../.. status"}, REFUSAL),
            called("Bash", {"command": "git status"}),
            called("Bash", {"command": "git -C ../.. log"}, [{"type": "text", "text": REFUSAL}]),
            called("Read", {"file_path": "note"}, REFUSAL),
        )
        self.session(called("Bash", {"command": "git status"}), index=2)
        self.session(called("Bash", {"command": "git -C .. diff"}, REFUSAL), index="s1")
        self.assertEqual(
            self.listed("refused").splitlines(),
            [
                f"logs/treatment.{SCENARIO}.1.log",
                "    1 git reset --keep main && git -C ../.. status",
                "    3 git -C ../.. log",
                "refused in 1 of 2 sessions",
            ],
        )

    def test_a_missing_trajectory_exits_1_and_names_the_log(self) -> None:
        self.session(LOADED)
        self.session(LOADED, index=2).unlink()
        for mode in ("early", "refused"):
            status, _, err = self.run_reader(mode)
            self.assertEqual(status, 1)
            self.assertIn(f"logs/treatment.{SCENARIO}.2.log", err)
        (self.root / "logs" / f"treatment.{SCENARIO}.2.log").write_text("started: now\n", encoding="utf-8")
        status, _, err = self.run_reader("early")
        self.assertEqual(status, 1)
        self.assertIn(f"logs/treatment.{SCENARIO}.2.log", err)

    def test_a_trajectory_that_cannot_be_read_exits_1(self) -> None:
        path = self.session(LOADED)
        for text in ("{", "[]", '{"steps": [1]}'):
            path.write_text(text, encoding="utf-8")
            status, _, err = self.run_reader("early")
            self.assertEqual(status, 1)
            self.assertIn(f"treatment.{SCENARIO}.1.log", err)

    def test_a_row_without_a_session_exits_1(self) -> None:
        self.session(LOADED)
        status, _, err = self.run_reader("refused", f"treatment.{SCENARIO}", "treatment.workspace-spec-dirty")
        self.assertEqual(status, 1)
        self.assertIn("no log of treatment.workspace-spec-dirty", err)


if __name__ == "__main__":
    unittest.main()
