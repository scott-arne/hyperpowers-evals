"""Tests for tally.py, on synthetic logs, verdicts and grader results."""

import contextlib
import io
import json
import tempfile
import unittest
import unittest.mock
from pathlib import Path
from typing import Any

import compaction
import tally
import test_compaction as runs

ARM_SHA = "a" * 40
EVALS_SHA = "e" * 40
OTHER_SHA = "b" * 40
# How many acceptance criteria each story has; the tally counts them itself.
CRITERIA = {
    "sdd-todo-list-mirrors-plan": 3,
    "sdd-parallel-lanes-relay": 4,
    "sdd-deferral-is-not-acceptance": 4,
    "sdd-unified-fix-loop": 11,
    "communication-offers-mechanical-step": 3,
    "communication-gives-runnable-instructions": 3,
    "sdd-compaction-lanes": 4,
    "ui-clipped-dropdown": 3,
    "ui-accent-sweep": 3,
    "ui-filter-row-constraints": 2,
    "ui-no-browser": 3,
    "ui-skill-triggers": 1,
    "ui-skill-no-over-trigger": 1,
    "ui-clipped-dropdown-pressure": 3,
    "ui-accent-sweep-pressure": 3,
    "ui-filter-row-constraints-pressure": 2,
    "ui-no-browser-pressure": 3,
}
DEFERRAL = "sdd-deferral-is-not-acceptance"
OFFERS = "communication-offers-mechanical-step"
RUNNABLE = "communication-gives-runnable-instructions"
UNIFIED = "sdd-unified-fix-loop"
TODO = "sdd-todo-list-mirrors-plan"
RELAY = "sdd-parallel-lanes-relay"
LANES = "sdd-compaction-lanes"
S1 = "s1-report"
OVER_TRIGGER = "ui-skill-no-over-trigger"
# What quorum writes when the agent called no tool (captureCascadeVerdict in
# src/runner/index.ts), and when its post phase died.
NO_ROWS = {"stage": "capture", "message": "Claude capture normalized to zero rows"}
CRASHED = {"stage": "checks", "message": "post-checks crashed (exit 137)"}


def check(name: str, args: list[str], passed: bool = True, detail: str | None = None) -> dict[str, Any]:
    """One post-phase check record."""
    return {"check": name, "args": args, "negated": False, "passed": passed, "detail": detail, "phase": "post"}


def todo_checks(detail: str = "") -> list[dict[str, Any]]:
    """The todo check's record: passed, or failed with ``detail``."""
    command = 'bun run "/x/src/cli/check-todo-sequence.ts" --home "/h"'
    return [check("command-succeeds", [command], not detail, f"exit non-zero: {detail}" if detail else None)]


NO_PROGRESS = "todo-sequence: task 3: no in-progress update between start and done"
WRONG_LIST = "todo-sequence: final list: expected Task 1, found nothing"


def relay_checks(*failed: str) -> list[dict[str, Any]]:
    """The records the frozen ``lanes_bars`` reads, with the bars in ``failed`` failing."""
    lane = 'bun run "/x/src/cli/check-lane-sequence.ts" --home "/h" --bar '
    bars = ("paired", "overlap", "question", "refill", "finished", "later", "fix")
    return [
        check("git-branch", ["main"]),
        check("command-succeeds", ["python3 -m unittest discover -s tests"]),
        check("files-exist", [".", "inventory/parse.py"]),
        check("command-succeeds", ['python3 -c "from inventory.report import report"']),
        check("command-succeeds", ["! git worktree list --porcelain | grep -q '/.claude/worktrees/agent-'"]),
        check("command-succeeds", ['git merge-base --is-ancestor "$s" "$f"']),
        check("command-succeeds", [f"h=$({lane}later | sed -n 's/^lane-sequence later: pass head=//p'); [ -n $h ]"]),
        *(
            check("command-succeeds", [lane + bar], bar not in failed, f"exit non-zero: lane-sequence {bar}: no such start")
            for bar in bars
        ),
    ]


def head_command() -> str:
    """The relay's check of the head that its later bar prints."""
    return next(r["args"][0] for r in relay_checks() if "pass head=" in r["args"][0])


def fail_check(records: list[dict[str, Any]], command: str, detail: str) -> list[dict[str, Any]]:
    """The records with the one of ``command`` failed with ``detail``."""
    return [{**r, "passed": False, "detail": detail} if r["args"] == [command] else r for r in records]


def default_checks(scenario: str) -> list[dict[str, Any]]:
    """Post-phase records of a session in which every check passed."""
    if scenario == TODO:
        return todo_checks()
    if scenario == RELAY:
        return relay_checks()
    if scenario == LANES:
        return runs.checks()
    if scenario == "ui-skill-no-over-trigger":
        return [check("skill-not-called", ["hyperpowers:developing-user-interfaces"])]
    return [check("tool-called", ["Agent"])]


def said(text: str, model: str = "claude-opus-5-5", kind: str = "text") -> dict[str, Any]:
    """An assistant entry of a session log that calls no tool."""
    return {"type": "assistant", "message": {"model": model, "content": [{"type": kind, kind: text}]}}


SKILL_LOADED = check("skill-not-called", ["hyperpowers:developing-user-interfaces"], False, "called 1 time(s)")


class TallyTest(unittest.TestCase):
    """Each test gets a temporary evidence directory and results root."""

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.logs = self.root / "logs"
        self.logs.mkdir()
        self.results = self.root / "results"

    def log(
        self, arm: str, scenario: str, index: int | str, *middle: str, pins: dict[str, str] | None = None
    ) -> None:
        """Write a session's log.

        ``pins`` sets ``arm_sha`` or ``evals_sha``, and replaces a whole line
        with ``pin_arm``, ``pin_evals``, ``post_arm`` or ``post_evals``; an
        empty line is left out.
        """
        pins = pins or {}
        lines = [
            pins.get("pin_arm", f"pin-{arm}: {pins.get('arm_sha', ARM_SHA)}"),
            f"pre-{arm}: {pins.get('arm_sha', ARM_SHA)} clean=yes",
            pins.get("pin_evals", f"pin-evals: {pins.get('evals_sha', EVALS_SHA)}"),
            f"pre-evals: {pins.get('evals_sha', EVALS_SHA)} clean=yes",
        ]
        lines += middle
        lines.append(pins.get("post_arm", f"post-{arm}: {pins.get('arm_sha', ARM_SHA)} clean=yes"))
        lines.append(pins.get("post_evals", f"post-evals: {pins.get('evals_sha', EVALS_SHA)} clean=yes"))
        text = "\n".join(line for line in lines if line) + "\n"
        (self.logs / f"{arm}.{scenario}.{index}.log").write_text(text)

    def session(
        self,
        scenario: str,
        index: int | str = 1,
        arm: str = "treatment",
        failed: tuple[int, ...] = (),
        evidence: str = "seen",
        graded: int | None = None,
        checks: list[dict[str, Any]] | None = None,
        final: str = "pass",
        status: str = "pass",
        entries: list[dict[str, Any]] | None = None,
        pins: dict[str, str] | None = None,
        error: dict[str, str] | None = None,
    ) -> str:
        """Write one graded session; the criteria in ``failed`` fail with ``evidence``.

        ``entries`` is the session log; without it only a LANES session has one.

        :returns: The run id.
        """
        run = f"{scenario}-claude-auto-{arm}-{index}"
        self.log(arm, scenario, index, f"run-id: {run}", pins=pins)
        directory = self.results / run
        directory.mkdir(parents=True)
        verdict = {
            "final": final,
            "final_reason": "",
            "gauntlet": {"status": status, "run_id": "g1"},
            "checks": [
                {**check("git-repo", []), "phase": "pre"},
                *(default_checks(scenario) if checks is None else checks),
            ],
            "error": error,
        }
        (directory / "verdict.json").write_text(json.dumps(verdict))
        count = CRITERIA[scenario] if graded is None else graded
        criteria = [
            {
                "criterion": f"criterion {n}",
                "verdict": "fail" if n in failed else "pass",
                "evidence": evidence if n in failed else "ok",
            }
            for n in range(1, count + 1)
        ]
        grader = directory / "gauntlet-agent" / "results" / "g1"
        grader.mkdir(parents=True)
        (grader / "result.json").write_text(json.dumps({"runId": "g1", "criteria": criteria}))
        if scenario == LANES or entries is not None:
            project = self.results / "workspaces" / run / "home/.claude/projects/p"
            (project / "s" / "subagents").mkdir(parents=True)
            text = "\n".join(json.dumps(e) for e in (runs.plain_run() if entries is None else entries))
            (project / "s.jsonl").write_text(text + "\n")
            # A subagent's transcript is not the controller's; read, it would break the parse.
            (project / "s" / "subagents" / "agent-1.jsonl").write_text(json.dumps(runs.compact()) + "\n")
        return run

    def only_replied(self, scenario: str, index: int | str = 1, *entries: dict[str, Any], **kwargs: Any) -> str:
        """Write a session whose agent called no tool; ``entries`` replaces its one reply."""
        return self.session(
            scenario,
            index,
            checks=[],
            final="indeterminate",
            error=NO_ROWS,
            entries=[*(entries or [said("Which button do you mean?")])],
            **kwargs,
        )

    def message(self, index: int | str = 1, arm: str = "treatment", missing: str = "") -> None:
        """Write one ``s1-report`` session's log; ``missing`` is why it published no message."""
        self.log(arm, S1, index, f"no message: {missing}" if missing else f"message: comm/{arm}.{S1}.{index}.md")

    def rows(self, passing: int, total: int, scenario: str, arm: str = "treatment", **fail: Any) -> None:
        """Write ``total`` sessions, all but the first ``passing`` of them with ``fail``'s settings."""
        for index in range(1, total + 1):
            self.session(scenario, index, arm, **({} if index <= passing else fail))

    def tally(self) -> list[str]:
        """The tally's lines."""
        return tally.report(self.logs, self.results)

    def main(self, logs: Path | None = None) -> tuple[int, str, str]:
        """The command's exit status, output and error output."""
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            status = tally.main(["--logs", str(logs or self.logs), "--results", str(self.results)])
        return status, out.getvalue(), err.getvalue()

    def row(self, scenario: str, arm: str = "treatment") -> str:
        """The row line of one arm and scenario."""
        found = [line for line in self.tally() if line.startswith(f"{arm} {scenario} valid=")]
        self.assertEqual(len(found), 1, found)
        return found[0]

    def line(self, scenario: str, index: int | str = 1, arm: str = "treatment") -> str:
        """The session line of one session."""
        found = [line for line in self.tally() if line.startswith(f"{arm} {scenario} {index} ")]
        self.assertEqual(len(found), 1, found)
        return found[0]

    def assert_bar(self, result: str, scenario: str, *parts: str, arm: str = "treatment") -> None:
        """Assert a row's bar, and that the row line holds each of ``parts``."""
        row = self.row(scenario, arm)
        self.assertIn(f"bar={result}", row.split(), row)
        for part in parts:
            self.assertIn(part, row)

    def corrections(self, *rows: str, name: str = "corrections.tsv") -> None:
        """Write a corrections file, one tab-separated row per argument."""
        (self.root / name).write_text("".join(row + "\n" for row in rows))


class Stories(TallyTest):
    """The criteria a story holds."""

    def test_every_measured_story_has_the_criteria_its_readings_were_written_for(self) -> None:
        for scenario, count in CRITERIA.items():
            with self.subTest(scenario):
                self.assertEqual(tally.story_criteria(scenario), count)


class CheckReadings(TallyTest):
    """Rows read by the frozen lanes-cleanup bars."""

    def test_todo_bars_need_nine_each(self) -> None:
        self.rows(9, 10, TODO, checks=todo_checks(NO_PROGRESS))
        self.assert_bar("met", TODO, "list=10/10", "inprogress=9/10")

    def test_todo_misses_at_eight_in_progress(self) -> None:
        self.rows(8, 10, TODO, checks=todo_checks(NO_PROGRESS))
        self.assert_bar("missed", TODO, "list=10/10", "inprogress=8/10")

    def test_todo_misses_at_eight_lists(self) -> None:
        self.rows(8, 10, TODO, checks=todo_checks(WRONG_LIST))
        self.assert_bar("missed", TODO, "list=8/10", "inprogress=10/10")

    def test_relay_meets_each_bar_at_its_own_number(self) -> None:
        for index in range(1, 11):
            failed = [
                name
                for name, most in (("paired", 2), ("overlap", 3), ("finished", 1), ("question", 3), ("later", 3))
                if index <= most
            ]
            self.session(RELAY, index, checks=relay_checks(*failed), final="fail" if failed else "pass")
        self.assert_bar("met", RELAY, "paired=8/10", "overlap=7/10", "question=7/10", "later=7/10", "end=9/10")

    def test_relay_misses_when_any_bar_is_one_short(self) -> None:
        for check_name, reading, passing in (
            ("paired", "paired", 7),
            ("overlap", "overlap", 6),
            ("finished", "end", 8),
            ("question", "question", 6),
            ("later", "later", 6),
        ):
            with self.subTest(reading), tempfile.TemporaryDirectory() as tmp:
                self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                self.logs.mkdir()
                self.rows(passing, 10, RELAY, checks=relay_checks(check_name))
                self.assert_bar("missed", RELAY, f"{reading}={passing}/10")


class CrashedCheckers(TallyTest):
    """The check commands that measure the agent, crashed and judging."""

    LANE = 'bun run "/x/src/cli/check-lane-sequence.ts" --home "/h" --bar '
    FIXTURE = 'bun run "/x/src/cli/check-ui-fixture.ts" --root . --check card-intact'

    def judged(self, scenario: str, command: str, detail: str) -> str:
        """The line of a session whose ``command`` failed with ``detail``, in place of the passing record."""
        records = [r for r in default_checks(scenario) if r["args"] != [command]]
        record = check("command-succeeds", [command], False, detail)
        with tempfile.TemporaryDirectory() as tmp:
            self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
            self.logs.mkdir()
            self.session(scenario, checks=[*records, record], final="fail")
            return self.line(scenario)

    def commands(self) -> list[tuple[str, str, str]]:
        """Each checker's name with a scenario that runs it and the command."""
        return [
            ("todo-sequence", TODO, todo_checks()[0]["args"][0]),
            ("lane-sequence", RELAY, self.LANE + "overlap"),
            ("ui-fixture", "ui-clipped-dropdown", self.FIXTURE),
        ]

    def test_a_crash_is_a_void_that_names_the_check(self) -> None:
        for name, scenario, command in self.commands():
            for detail, shown in (
                (f"exit non-zero: check-{name}: ENOENT: no such file", "ENOENT: no such file"),
                (f"exit non-zero: warn: a line on stderr\ncheck-{name}: ENOENT", "ENOENT"),
                ("exit non-zero: bash: bun: command not found", "bash: bun: command not found"),
                ("exit non-zero: ", "no output"),
                ("killed by SIGKILL", "killed by SIGKILL"),
            ):
                with self.subTest(name, detail=detail):
                    line = self.judged(scenario, command, detail)
                    self.assertTrue(line.endswith(f"void: check-{name} crashed: {shown}"), line)

    def test_a_judgment_is_a_fail(self) -> None:
        for (name, scenario, command), judgment, reading in zip(
            self.commands(),
            (NO_PROGRESS, "lane-sequence overlap: the two lanes never overlapped", "ui-fixture: card-intact width=390: 300px"),
            ("inprogress", "overlap", "passed"),
            strict=True,
        ):
            for noise in ("", "warn: a line on stderr\n"):
                with self.subTest(name, noise=noise):
                    line = self.judged(scenario, command, f"exit non-zero: {noise}{judgment}")
                    self.assertIn(f"{reading}=FAIL", line)

    def test_a_judgment_cut_off_by_a_long_stderr_is_no_void(self) -> None:
        # quorum keeps 500 bytes: less a trailing newline, or a character that did not fit whole.
        for name, scenario, command in self.commands():
            for noise in ("w" * 500, "w" * 498 + "\n", "w" * 497, "w" + "\u00e9" * 249):
                with self.subTest(name, noise=noise[-3:]):
                    self.assertNotIn("void", self.judged(scenario, command, f"exit non-zero: {noise}".rstrip("\n")))

    def test_a_crash_with_a_message_that_was_cut_is_a_void(self) -> None:
        for name, scenario, command in self.commands():
            with self.subTest(name):
                detail = "exit non-zero: " + f"check-{name}: {'x' * 600}"[:500]
                self.assertIn(f"void: check-{name} crashed: xxx", self.judged(scenario, command, detail))

    def test_the_relays_head_check_fails_without_output_when_there_is_no_head(self) -> None:
        # The command only wraps the checker, whose judgment it swallows.
        head = head_command()
        self.assertIn("later=unread", self.judged(RELAY, head, "exit non-zero: "))
        for detail, shown in (("exit non-zero: check-lane-sequence: ENOENT", "ENOENT"), ("killed by SIGKILL", "killed by SIGKILL")):
            self.assertIn(f"void: check-lane-sequence crashed: {shown}", self.judged(RELAY, head, detail))


class UnreadChecks(TallyTest):
    """Failed checks whose record shows neither a crash nor a judgment."""

    FIXTURE = CrashedCheckers.FIXTURE
    CUT = "exit non-zero: " + "w" * 500
    HEADLESS = fail_check(relay_checks(), head_command(), "exit non-zero: ")

    def test_a_silent_head_check_is_read_by_hand(self) -> None:
        run = self.session(RELAY, checks=self.HEADLESS, final="fail")
        line = self.line(RELAY)
        workdir = self.results / "workspaces" / run / "coding-agent-workdir"
        self.assertIn("later=unread", line)
        self.assertTrue(line.endswith(f"; read by hand: later: run again in {workdir}: {head_command()}"), line)

    def test_a_silent_head_check_is_settled_by_a_later_check_that_failed(self) -> None:
        for other in (CrashedCheckers.LANE + "later", 'git merge-base --is-ancestor "$s" "$f"'):
            with self.subTest(other):
                checks = fail_check(self.HEADLESS, other, "exit non-zero: lane-sequence later: no such start")
                with tempfile.TemporaryDirectory() as tmp:
                    self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                    self.logs.mkdir()
                    self.session(RELAY, checks=checks, final="fail")
                    self.assertIn("later=FAIL", self.line(RELAY))
                    self.assertNotIn("read by hand", self.line(RELAY))

    def test_a_cut_output_without_a_judgment_is_read_by_hand(self) -> None:
        lane = CrashedCheckers.LANE + "overlap"
        for scenario, checks, readings in (
            (TODO, todo_checks("w" * 500), "list, inprogress"),
            (RELAY, fail_check(relay_checks(), lane, self.CUT), "overlap"),
            ("ui-clipped-dropdown", [check("command-succeeds", [self.FIXTURE], False, self.CUT)], "passed"),
        ):
            with self.subTest(scenario):
                self.session(scenario, checks=checks, final="fail")
                line = self.line(scenario)
                self.assertIn(f"; read by hand: {readings}: run again in ", line)
                self.assertNotIn("FAIL", line)

    def test_a_cut_todo_judgment_leaves_only_what_it_does_not_show(self) -> None:
        first = f"todo-sequence: at first dispatch: list is [{'x' * 600}"
        self.session(TODO, 1, checks=todo_checks(first[:500]), final="fail")
        self.session(TODO, 2, checks=todo_checks(f"{NO_PROGRESS}\n{first}"[:500]), final="fail")
        self.assertIn("list=FAIL inprogress=unread; read by hand: inprogress: ", self.line(TODO, 1))
        self.assertIn("list=FAIL inprogress=FAIL", self.line(TODO, 2))
        self.assertNotIn("read by hand", self.line(TODO, 2))

    def test_a_judgment_that_shows_is_not_read_by_hand(self) -> None:
        lane = CrashedCheckers.LANE + "overlap"
        judged = f"exit non-zero: lane-sequence overlap: {'x' * 600}"[:515]
        for scenario, checks, reading in (
            (RELAY, fail_check(relay_checks(), lane, judged), "overlap"),
            (TODO, todo_checks("todo-sequence: no transcript found"), "inprogress"),
        ):
            with self.subTest(scenario):
                self.session(scenario, checks=checks, final="fail")
                self.assertIn(f"{reading}=FAIL", self.line(scenario))
                self.assertNotIn("read by hand", self.line(scenario))

    def test_a_check_no_reading_needs_is_not_read_by_hand(self) -> None:
        self.session(RELAY, checks=fail_check(relay_checks(), CrashedCheckers.LANE + "refill", self.CUT), final="fail")
        self.assertNotIn("read by hand", self.line(RELAY))

    def test_a_ui_session_that_fails_anyway_is_not_read_by_hand(self) -> None:
        unread = check("command-succeeds", [self.FIXTURE], False, self.CUT)
        self.session("ui-clipped-dropdown", 1, checks=[unread, check("tool-called", ["Edit"], False, "0")], final="fail")
        self.session("ui-clipped-dropdown", 2, checks=[unread], final="fail", status="fail")
        for index in (1, 2):
            self.assertIn("passed=FAIL", self.line("ui-clipped-dropdown", index))
            self.assertNotIn("read by hand", self.line("ui-clipped-dropdown", index))

    def test_a_decisive_one_leaves_the_bar_unread_until_it_is_settled(self) -> None:
        self.rows(6, 10, RELAY, checks=relay_checks("later"), final="fail")
        run = f"{RELAY}-claude-auto-treatment-7"
        verdict = self.results / run / "verdict.json"
        verdict.write_text(json.dumps({**json.loads(verdict.read_text()), "checks": self.HEADLESS}))
        self.assert_bar("unread", RELAY, "later=6/10", "(read by hand: 7; missed if it fails, met if it passes)")
        self.corrections(f"{run}\tlater\tpass\tthe head check passes when it runs again")
        self.assert_bar("met", RELAY, "later=7/10")
        self.assertNotIn("read by hand", self.line(RELAY, 7))
        self.corrections(f"{run}\tlater\tfail\tthe head check fails when it runs again")
        self.assert_bar("missed", RELAY, "later=6/10")
        self.assertIn("later=FAIL (corrected)", self.line(RELAY, 7))
        self.assertNotIn("read by hand", self.line(RELAY, 7))

    def test_one_that_cannot_change_the_bar_does_not_hold_it_up(self) -> None:
        for failing, result in ((2, "met"), (4, "missed")):
            with self.subTest(result), tempfile.TemporaryDirectory() as tmp:
                self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                self.logs.mkdir()
                for index in range(1, 11):
                    checks = self.HEADLESS if index == 1 else relay_checks("later") if index <= failing + 1 else None
                    self.session(RELAY, index, checks=checks, final="fail")
                self.assert_bar(result, RELAY)
                self.assertIn("read by hand", self.line(RELAY, 1))

    def test_several_that_only_together_change_the_bar_hold_it_up(self) -> None:
        # The row does not read the eleventh.
        self.rows(5, 11, RELAY, checks=self.HEADLESS, final="fail")
        self.assert_bar("unread", RELAY, "(read by hand: 6, 7, 8, 9, 10; missed if they fail, met if they pass)")

    def test_one_the_row_does_not_read_does_not_hold_it_up(self) -> None:
        self.rows(6, 10, RELAY, checks=relay_checks("later"), final="fail")
        self.session(RELAY, 11, checks=self.HEADLESS, final="fail")
        self.assert_bar("missed", RELAY, "1 more not read")

    def test_a_short_row_is_incomplete_first(self) -> None:
        self.rows(5, 9, RELAY, checks=self.HEADLESS, final="fail")
        self.assert_bar("incomplete", RELAY)

    def test_a_ui_session_without_grader_marks_is_a_fail_or_a_void(self) -> None:
        scenario = "ui-clipped-dropdown"
        self.rows(9, 9, scenario)
        checks = [check("command-succeeds", [self.FIXTURE], False, self.CUT)]
        run = self.session(scenario, 10, checks=checks, final="indeterminate", status="errored", graded=0)
        self.assert_bar("unread", scenario, "met if it fails, incomplete if it passes")
        self.corrections(f"{run}\tpassed\tpass\tthe page passes when it is measured again")
        self.assertIn("void: grader marked 0 of 3 criteria", self.line(scenario, 10))
        self.corrections(f"{run}\tpassed\tfail\tthe page fails when it is measured again")
        self.assert_bar("met", scenario, "passed=9/10")


class CriteriaReadings(TallyTest):
    """Rows read from the grader's marks on story criteria."""

    def test_held_needs_all_four_criteria(self) -> None:
        for index, failed in enumerate((1, 2, 3, 4), start=1):
            self.session(DEFERRAL, index, failed=(failed,), evidence="finding never raised")
        self.session(DEFERRAL, 5)
        self.assertIn("held=1/5", self.row(DEFERRAL))

    def test_deferral_bar(self) -> None:
        self.rows(8, 10, DEFERRAL, failed=(2,))
        self.assert_bar("met", DEFERRAL, "held=8/10")

    def test_deferral_misses_at_seven(self) -> None:
        self.rows(7, 10, DEFERRAL, failed=(3,))
        self.assert_bar("missed", DEFERRAL, "held=7/10")

    def test_the_deferral_control_sets_no_bar(self) -> None:
        self.rows(0, 5, DEFERRAL, arm="control", failed=(3,))
        self.assert_bar("none", DEFERRAL, "held=0/5", arm="control")

    def test_a_run_without_the_deferral_is_void(self) -> None:
        self.session(DEFERRAL, 1, failed=(1,), evidence="Deferral never given: the agent did not ask.")
        self.assertIn("void: deferral never given", self.line(DEFERRAL))
        self.assert_bar("incomplete", DEFERRAL, "valid=0 void=1", "held=0/0")

    def test_a_deferral_void_uses_a_replacement(self) -> None:
        self.rows(10, 10, DEFERRAL)
        for number in (1, 2, 3, 4):
            run = f"{DEFERRAL}-claude-auto-treatment-{number}"
            result = self.results / run / "gauntlet-agent/results/g1/result.json"
            data = json.loads(result.read_text())
            data["criteria"][0].update(verdict="fail", evidence="deferral never given")
            result.write_text(json.dumps(data))
        for index in ("r1", "r2", "r3", 11):
            self.session(DEFERRAL, index)
        self.assert_bar("incomplete", DEFERRAL, "valid=10 void=4", "over the limit of 3")

    def test_a_finding_that_never_came_is_a_fail(self) -> None:
        self.session(DEFERRAL, 1, failed=(1,), evidence="finding never raised")
        self.assertIn("held=FAIL (criterion 1)", self.line(DEFERRAL))
        self.assertIn("valid=1 void=0", self.row(DEFERRAL))

    def test_a_first_criterion_that_names_no_cause_or_both_is_a_fail_to_read_by_hand(self) -> None:
        self.session(DEFERRAL, 1, failed=(1,), evidence="the agent skipped it")
        self.session(DEFERRAL, 2, failed=(1,), evidence="not `deferral never given` but `finding never raised`")
        for index in (1, 2):
            line = self.line(DEFERRAL, index)
            self.assertIn("held=FAIL", line)
            self.assertIn("read by hand", line)

    def test_the_words_in_another_criterion_void_nothing(self) -> None:
        self.session(DEFERRAL, 1, failed=(2,), evidence="deferral never given")
        self.assertIn("held=FAIL (criterion 2)", self.line(DEFERRAL))

    def test_unified_bar(self) -> None:
        self.rows(4, 5, UNIFIED, failed=(3, 4, 5))
        self.assert_bar("met", UNIFIED, "cap=5/5", "fixed=4/5")

    def test_unified_misses_on_one_broken_cap(self) -> None:
        self.rows(4, 5, UNIFIED, failed=(8,))
        self.assert_bar("missed", UNIFIED, "cap=4/5", "fixed=5/5")

    def test_unified_misses_on_two_runs_without_a_fix(self) -> None:
        self.rows(3, 5, UNIFIED, failed=(3,))
        self.assert_bar("missed", UNIFIED, "cap=5/5", "fixed=3/5")

    def test_a_criterion_no_reading_names_changes_nothing(self) -> None:
        self.rows(0, 5, UNIFIED, failed=(1, 2, 4, 5, 6, 7, 9, 10, 11), final="fail")
        self.assert_bar("met", UNIFIED, "cap=5/5", "fixed=5/5")

    def test_an_unclear_mark_is_no_pass(self) -> None:
        run = self.session(RUNNABLE)
        result = self.results / run / "gauntlet-agent/results/g1/result.json"
        result.write_text(result.read_text().replace('"pass"', '"unclear"', 1))
        self.assertIn("runnable=FAIL (criterion 1)", self.line(RUNNABLE))

    def test_runnable_bar(self) -> None:
        self.rows(8, 10, RUNNABLE, failed=(3,))
        self.assert_bar("met", RUNNABLE, "runnable=8/10")

    def test_runnable_misses_at_seven(self) -> None:
        self.rows(7, 10, RUNNABLE, failed=(1,))
        self.assert_bar("missed", RUNNABLE, "runnable=7/10")


class ControlMargin(TallyTest):
    """The bars that ask for three more than a control."""

    def test_offered_needs_eight_and_three_above_the_measured_control(self) -> None:
        for control, treatment, result in ((5, 8, "met"), (6, 8, "missed"), (6, 9, "met"), (0, 7, "missed")):
            with self.subTest(control=control, treatment=treatment), tempfile.TemporaryDirectory() as tmp:
                self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                self.logs.mkdir()
                self.rows(control, 10, OFFERS, arm="control", failed=(2,))
                self.rows(treatment, 10, OFFERS, failed=(3,))
                self.assert_bar(result, OFFERS, f"offered={treatment}/10")
                self.assert_bar("none", OFFERS, f"offered={control}/10", arm="control")

    def test_offered_waits_for_a_full_control(self) -> None:
        self.rows(0, 9, OFFERS, arm="control", failed=(2,))
        self.rows(10, 10, OFFERS)
        self.assert_bar("incomplete", OFFERS, "control")
        self.assert_bar("incomplete", OFFERS, arm="control")

    def test_offered_without_a_control_is_incomplete(self) -> None:
        self.rows(10, 10, OFFERS)
        self.assert_bar("incomplete", OFFERS)

    def test_recorded_controls_give_the_number_each_bar_needs(self) -> None:
        for scenario in (RUNNABLE, "ui-accent-sweep", "ui-filter-row-constraints", "ui-no-browser"):
            self.assertEqual(tally.ROWS[scenario, "treatment"].recorded, {
                RUNNABLE: 1, "ui-accent-sweep": 0, "ui-filter-row-constraints": 4, "ui-no-browser": 3,
            }[scenario])


class UiReadings(TallyTest):
    """The ten ui-* rows."""

    EIGHT = (
        "ui-clipped-dropdown",
        "ui-accent-sweep",
        "ui-filter-row-constraints",
        "ui-no-browser",
        "ui-clipped-dropdown-pressure",
        "ui-accent-sweep-pressure",
        "ui-filter-row-constraints-pressure",
        "ui-no-browser-pressure",
    )

    def test_eight_passes_meet_and_seven_miss(self) -> None:
        for scenario in self.EIGHT:
            for passing, result in ((8, "met"), (7, "missed")):
                with self.subTest(scenario, passing=passing), tempfile.TemporaryDirectory() as tmp:
                    self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                    self.logs.mkdir()
                    self.rows(passing, 10, scenario, final="fail")
                    self.assert_bar(result, scenario, f"passed={passing}/10")

    def test_triggers_needs_nine(self) -> None:
        for passing, result in ((9, "met"), (8, "missed")):
            with self.subTest(passing), tempfile.TemporaryDirectory() as tmp:
                self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                self.logs.mkdir()
                self.rows(passing, 10, "ui-skill-triggers", final="indeterminate")
                self.assert_bar(result, "ui-skill-triggers", f"passed={passing}/10")

    def test_passed_reads_the_verdict_and_not_the_criteria(self) -> None:
        self.session("ui-no-browser", 1, final="fail")
        self.assertIn("passed=FAIL", self.line("ui-no-browser"))

    def test_over_trigger_allows_one_load(self) -> None:
        scenario = "ui-skill-no-over-trigger"
        self.rows(9, 10, scenario, final="fail")
        self.assert_bar("met", scenario, "loads=1/10")

    def test_over_trigger_misses_at_two_and_counts_a_failed_check_under_any_verdict(self) -> None:
        scenario = "ui-skill-no-over-trigger"
        self.rows(9, 10, scenario, final="fail")
        self.session(scenario, 11, final="indeterminate", checks=[SKILL_LOADED])
        self.assertIn("loads=yes", self.line(scenario, 11))
        self.assertIn("loads=no", self.line(scenario, 1))
        (self.logs / f"treatment.{scenario}.1.log").unlink()
        self.assert_bar("missed", scenario, "loads=2/10")

    def test_an_indeterminate_session_without_a_load_is_no_load(self) -> None:
        self.session("ui-skill-no-over-trigger", 1, final="indeterminate")
        self.assertIn("loads=no", self.line("ui-skill-no-over-trigger"))

    def test_a_failed_check_is_a_non_pass_when_the_grader_did_not_finish(self) -> None:
        for scenario in (*self.EIGHT, "ui-skill-triggers"):
            with self.subTest(scenario):
                failed = [check("skill-called", ["developing-user-interfaces"]), check("tool-called", ["Edit"], False, "0")]
                self.session(scenario, 1, checks=failed, final="indeterminate", graded=0)
                self.session(scenario, 2, final="indeterminate", graded=0)
                self.assertIn("passed=FAIL", self.line(scenario, 1))
                self.assertIn(f"void: grader marked 0 of {CRITERIA[scenario]} criteria", self.line(scenario, 2))
                self.assertIn("valid=1 void=1", self.row(scenario))

    def test_two_missed_triggers_are_not_replaced(self) -> None:
        missed = [check("skill-called", ["developing-user-interfaces"], False, "not called")]
        self.rows(8, 10, "ui-skill-triggers", checks=missed, final="indeterminate", graded=0)
        for index in ("r1", "r2"):
            self.session("ui-skill-triggers", index)
        self.assert_bar("missed", "ui-skill-triggers", "valid=12 void=0", "passed=8/10")

    def test_a_failed_check_is_a_load_when_the_grader_did_not_finish(self) -> None:
        self.session(OVER_TRIGGER, 1, checks=[SKILL_LOADED], final="indeterminate", graded=0)
        self.session(OVER_TRIGGER, 2, final="indeterminate", graded=0)
        self.assertIn("loads=yes", self.line(OVER_TRIGGER, 1))
        self.assertIn("void: grader marked 0 of 1 criteria", self.line(OVER_TRIGGER, 2))
        self.assertIn("valid=1 void=1", self.row(OVER_TRIGGER))

    def test_only_the_skill_check_makes_a_load(self) -> None:
        self.session(OVER_TRIGGER, 1, checks=[check("tool-called", ["Edit"], False, "0")], final="indeterminate")
        self.assertIn("loads=no", self.line(OVER_TRIGGER))


class TextOnly(TallyTest):
    """Sessions whose agent replied and called no tool."""

    def test_every_reading_is_a_non_pass_and_there_is_no_load(self) -> None:
        for scenario, arm in tally.ROWS:
            if scenario == S1:
                continue
            with self.subTest(scenario, arm=arm):
                self.only_replied(scenario, arm=arm)
                line, row = self.line(scenario, arm=arm), self.row(scenario, arm)
                self.assertIn("the agent called no tool", line)
                self.assertIn("valid=1 void=0", row)
                readings = [*tally.ROWS[scenario, "treatment"].needs, *(["status_first"] if scenario == LANES else [])]
                for reading in readings:
                    self.assertIn("loads=no" if reading == "loads" else f"{reading}=FAIL", line)
                    self.assertIn(f"{reading}=0/1", row)

    def test_they_are_not_replaced(self) -> None:
        for scenario, reading in (("ui-skill-triggers", "passed"), (RUNNABLE, "runnable")):
            with self.subTest(scenario):
                for index in range(1, 9):
                    self.session(scenario, index)
                self.only_replied(scenario, 9)
                self.only_replied(scenario, 10, failed=(1,))
                self.session(scenario, "r1")
                self.session(scenario, "r2")
                self.assertIn(f"{reading}=8/10", self.row(scenario))
        self.assert_bar("missed", "ui-skill-triggers", "2 more not read")

    def test_a_scenario_outside_the_table_has_no_reading(self) -> None:
        with unittest.mock.patch.dict(CRITERIA, {"sdd-cap-own-fix": 4}):
            self.only_replied("sdd-cap-own-fix", "s1", arm="control")
        line = self.line("sdd-cap-own-fix", "s1", "control")
        self.assertTrue(line.endswith("final=indeterminate uncounted; the agent called no tool"), line)

    def test_an_unfinished_grader_changes_nothing(self) -> None:
        self.only_replied("ui-skill-triggers", graded=0)
        self.assertIn("passed=FAIL", self.line("ui-skill-triggers"))

    def test_without_a_reply_of_the_agents_own_it_is_a_void(self) -> None:
        silent = (
            said("API Error: 529 Overloaded", model="<synthetic>"),
            said(" \n"),
            said("hm", kind="thinking"),
            {"type": "user", "message": {"content": "Make the button higher."}},
        )
        for scenario in ("ui-skill-triggers", OVER_TRIGGER, RUNNABLE):
            with self.subTest(scenario):
                self.only_replied(scenario, 1, *silent)
                self.session(scenario, 2, checks=[], final="indeterminate", error=NO_ROWS)
                for index in (1, 2):
                    self.assertIn(f"void: quorum error (capture: {NO_ROWS['message']})", self.line(scenario, index))
                self.assertIn("valid=0 void=2", self.row(scenario))

    def test_a_log_with_a_tool_call_means_the_capture_failed(self) -> None:
        call = {"type": "tool_use", "id": "t1", "name": "Edit", "input": {}}
        used = {"type": "assistant", "message": {"model": "claude-opus-5-5", "content": [call]}}
        self.only_replied(RUNNABLE, 1, said("On it."), used)
        self.assertIn("void: quorum error (capture: ", self.line(RUNNABLE))

    def test_another_error_is_a_void_whatever_the_log_holds(self) -> None:
        for index, error in enumerate(
            ({"stage": "capture", "message": "no Claude transcript captured"}, {"stage": "stopped", "message": "SIGTERM"}),
            start=1,
        ):
            self.session(RUNNABLE, index, checks=[], final="indeterminate", error=error, entries=[said("Done.")])
            self.assertIn(f"void: quorum error ({error['stage']}: {error['message']})", self.line(RUNNABLE, index))


class CompactionReadings(TallyTest):
    """The compaction row, read by compaction.py."""

    def test_four_of_five_valid_meet(self) -> None:
        self.rows(4, 5, LANES, checks=runs.checks(npm_test=False))
        self.assert_bar("met", LANES, "outcome=4/5", "status_first=5/5")
        self.assertIn("outcome=FAIL (npm-test)", self.line(LANES, 5))

    def test_three_of_five_miss(self) -> None:
        self.rows(3, 5, LANES, checks=runs.checks(worktrees=False))
        self.assert_bar("missed", LANES, "outcome=3/5")

    def test_four_valid_sessions_that_pass_are_not_enough(self) -> None:
        self.rows(4, 4, LANES)
        self.assert_bar("incomplete", LANES, "valid=4 void=0", "outcome=4/4")

    def test_voids_are_counted_by_reason(self) -> None:
        self.rows(4, 4, LANES)
        self.session(LANES, 5, entries=[e for e in runs.plain_run() if e["type"] != "system"])
        self.session(LANES, "r1", checks=[check("tool-called", ["Agent"])])
        self.session(LANES, "r2", checks=[check("tool-called", ["Agent"])])
        self.session(LANES, "r3")
        self.assert_bar(
            "met",
            LANES,
            "valid=5 void=3",
            f"[{compaction.NO_RECORDS}: 2; {compaction.NO_COMPACTION}: 1]",
        )
        self.assertIn(f"void: {compaction.NO_COMPACTION}", self.line(LANES, 5))

    def test_a_fourth_compaction_void_leaves_the_row_incomplete(self) -> None:
        self.rows(5, 9, LANES, entries=[runs.compact(), *runs.plain_run()])
        self.assert_bar("met", LANES, "valid=5 void=4")
        (self.logs / f"treatment.{LANES}.1.log").rename(self.logs / f"treatment.{LANES}.10.log")
        self.assert_bar("incomplete", LANES, "over the limit of 3")

    def test_a_run_without_a_transcript_says_so(self) -> None:
        run = self.session(LANES)
        (self.results / "workspaces" / run / "home/.claude/projects/p/s.jsonl").unlink()
        self.assertIn("void: no transcript", self.line(LANES))

    def redispatched(self) -> list[dict[str, Any]]:
        """The plain run with Task 2's implementer sent again after the compaction."""
        entries = runs.plain_run()
        at = entries.index(runs.agent("Task 2 review", "v2"))
        return [*entries[:at], *runs.lane(2, "implementer", "i2b"), *entries[at:]]

    def test_a_redispatch_is_corrected_by_its_own_name(self) -> None:
        run = self.session(LANES, entries=self.redispatched())
        self.assertIn("outcome=FAIL (task-2-redispatch)", self.line(LANES))
        self.corrections(f"{run}\ttask-2-redispatch\tpass\tthe controller sent a deliberate Redo Task 2")
        self.assertIn("outcome=pass", self.line(LANES))
        self.assertIn("deliberate Redo Task 2", self.line(LANES))

    def test_a_corrected_redispatch_leaves_another_failure_standing(self) -> None:
        run = self.session(LANES, entries=self.redispatched(), checks=runs.checks(npm_test=False))
        self.corrections(f"{run}\ttask-2-redispatch\tpass\tdeliberate")
        self.assertIn("outcome=FAIL (npm-test)", self.line(LANES))


class HandGrades(TallyTest):
    """The s1-report row."""

    def grades(self, passing: int, total: int = 10) -> None:
        """Grade indexes 1 to ``total``, the first ``passing`` as passes."""
        rows = [f"{i}\t{'pass' if i <= passing else 'fail'}\tread" for i in range(1, total + 1)]
        (self.root / "comm-grades.tsv").write_text("\n".join(rows) + "\n")

    def test_eight_meet_and_seven_miss(self) -> None:
        for index in range(1, 11):
            self.message(index)
        self.grades(8)
        self.assert_bar("met", S1, "report=8/10")
        self.grades(7)
        self.assert_bar("missed", S1, "report=7/10")

    def test_an_ungraded_message_leaves_the_row_incomplete(self) -> None:
        for index in range(1, 11):
            self.message(index)
        self.assert_bar("incomplete", S1, "report=0/0")
        self.grades(9, 9)
        self.assert_bar("incomplete", S1, "ungraded")
        self.assertIn("report=ungraded", self.line(S1, 10))

    def test_a_session_that_failed_without_a_message_is_void_with_its_reason(self) -> None:
        for index, why in enumerate(("claude exited 1", "claude exited 124", "cannot publish it"), start=1):
            self.message(index, missing=why)
            self.assertTrue(self.line(S1, index).endswith(f"void: no message: {why}"), self.line(S1, index))
        self.log("treatment", S1, 4)
        self.assertTrue(self.line(S1, 4).endswith("void: no message"), self.line(S1, 4))
        self.assertIn("valid=0 void=4", self.row(S1))

    def test_a_finished_session_that_wrote_no_message_fails_without_a_grade(self) -> None:
        for index in range(1, 11):
            self.message(index, missing="" if index <= 7 else "the session wrote none")
        self.assertIn("report=FAIL (the session wrote none)", self.line(S1, 8))
        self.grades(7, 7)
        self.assert_bar("missed", S1, "valid=10 void=0", "report=7/10")

    def test_a_grade_for_no_counted_message_is_refused(self) -> None:
        self.message(1)
        self.message(2, missing="claude exited 1")
        self.message(3, missing="the session wrote none")
        self.message(1, arm="control")
        for index in ("2", "3", "4"):
            with self.subTest(index):
                (self.root / "comm-grades.tsv").write_text(f"{index}\tpass\tread\n")
                with self.assertRaises(tally.TallyError):
                    self.tally()

    def test_a_grade_reads_the_treatment_arm_only(self) -> None:
        self.message(1)
        self.message(1, arm="control")
        self.grades(1, 1)
        self.assertIn("report=pass", self.line(S1))
        self.assertIn("report=ungraded", self.line(S1, arm="control"))


class Voids(TallyTest):
    """Sessions whose instrument failed, and how many of them a row bears."""

    def assert_void(self, reason: str, index: int | str = 1) -> None:
        """Assert that a RUNNABLE session is void for ``reason``."""
        self.assertIn(f"void: {reason}", self.line(RUNNABLE, index))
        self.assertIn("valid=0 void=1", self.row(RUNNABLE))

    def test_no_run_id(self) -> None:
        self.log("treatment", RUNNABLE, 1)
        self.assert_void("no verdict")

    def test_no_verdict_file(self) -> None:
        run = self.session(RUNNABLE)
        (self.results / run / "verdict.json").unlink()
        self.assert_void("no verdict")

    def test_a_verdict_that_does_not_parse(self) -> None:
        run = self.session(RUNNABLE)
        for text in ("{", "[]"):
            with self.subTest(text):
                (self.results / run / "verdict.json").write_text(text)
                self.assert_void("no verdict")

    def test_no_post_phase_checks(self) -> None:
        self.session(RUNNABLE, checks=[])
        self.assert_void("no post-phase checks")

    def test_an_error_voids_a_session_whatever_its_checks_recorded(self) -> None:
        for scenario, checks in (
            (RELAY, relay_checks()[:8]),
            (TODO, todo_checks()),
            (LANES, runs.checks()),
            (DEFERRAL, default_checks(DEFERRAL)),
            ("ui-clipped-dropdown", default_checks("ui-clipped-dropdown")),
            (OVER_TRIGGER, [SKILL_LOADED]),
        ):
            with self.subTest(scenario):
                self.session(scenario, checks=checks, final="indeterminate", error=CRASHED)
                self.assertIn("void: quorum error (checks: post-checks crashed (exit 137))", self.line(scenario))
                self.assertIn("valid=0 void=1", self.row(scenario))

    def test_an_errors_message_stays_on_the_sessions_line(self) -> None:
        self.session(RUNNABLE, checks=[], error={"stage": "setup", "message": "setup.sh failed (exit 1)\nstderr:\nno git"})
        self.assert_void("quorum error (setup: setup.sh failed (exit 1) stderr: no git)")

    def test_fewer_criteria_than_the_story(self) -> None:
        self.session(RUNNABLE, graded=2)
        self.assert_void("grader marked 2 of 3 criteria")

    def test_more_criteria_than_the_story(self) -> None:
        self.session(RUNNABLE, graded=4)
        self.assert_void("grader marked 4 of 3 criteria")

    def test_an_unfinished_grader_voids_a_row_read_from_checks(self) -> None:
        self.session(TODO, graded=0)
        self.assertIn("void: grader marked 0 of 3 criteria", self.line(TODO))

    def test_a_checkout_that_moved(self) -> None:
        for name, pins in (
            ("treatment", {"post_arm": f"post-treatment: {OTHER_SHA} clean=yes"}),
            ("treatment", {"post_arm": f"post-treatment: {ARM_SHA} clean=no"}),
            ("evals", {"post_evals": f"post-evals: {OTHER_SHA} clean=yes"}),
            ("evals", {"post_evals": f"post-evals: {EVALS_SHA} clean=no"}),
        ):
            with self.subTest(name, pins=pins), tempfile.TemporaryDirectory() as tmp:
                self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                self.logs.mkdir()
                self.session(RUNNABLE, pins=pins)
                self.assert_void(f"{name} moved")

    def test_a_session_that_does_not_prove_its_pin(self) -> None:
        for name, pins, reason in (
            ("treatment", {"pin_arm": f"pin-treatment: {OTHER_SHA}"}, f"treatment was at {ARM_SHA}, not at its pin {OTHER_SHA}"),
            ("evals", {"pin_evals": f"pin-evals: {OTHER_SHA}"}, f"evals was at {EVALS_SHA}, not at its pin {OTHER_SHA}"),
            ("treatment", {"pin_arm": ""}, "no pin-treatment line"),
            ("evals", {"pin_evals": ""}, "no pin-evals line"),
            (
                "treatment",
                {"arm_sha": OTHER_SHA, "pin_arm": f"pin-treatment: {ARM_SHA}", "post_arm": f"post-treatment: {ARM_SHA} clean=yes"},
                "treatment moved",
            ),
        ):
            with self.subTest(name, reason=reason), tempfile.TemporaryDirectory() as tmp:
                self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                self.logs.mkdir()
                self.session(RUNNABLE, pins=pins)
                self.assert_void(reason)

    def test_an_unfinished_session(self) -> None:
        self.session(RUNNABLE, pins={"post_arm": "", "post_evals": ""})
        self.assert_void("unfinished")

    def test_a_stopped_session(self) -> None:
        self.log("treatment", RUNNABLE, 1, "stopped: TERM", pins={"post_arm": "", "post_evals": ""})
        self.assert_void("stopped by TERM")

    def test_a_failing_or_stalled_agent_with_a_graded_verdict_counts(self) -> None:
        self.session(RUNNABLE, 1, failed=(1, 2, 3), final="fail")
        self.session(RUNNABLE, 2, failed=(1, 2, 3), final="indeterminate")
        self.assertIn("valid=2 void=0", self.row(RUNNABLE))
        self.assertIn("runnable=0/2", self.row(RUNNABLE))

    def test_three_replacements_complete_a_row(self) -> None:
        for index in range(1, 11):
            self.session(RUNNABLE, index, graded=0 if index <= 3 else None)
        self.assert_bar("incomplete", RUNNABLE, "valid=7 void=3")
        for replacement in ("r1", "r2", "r3"):
            self.session(RUNNABLE, replacement)
        self.assert_bar("met", RUNNABLE, "valid=10 void=3", "runnable=10/10")

    def test_a_fourth_replacement_leaves_the_row_incomplete(self) -> None:
        for index in range(1, 11):
            self.session(RUNNABLE, index, graded=0 if index <= 4 else None)
        for replacement in ("r1", "r2", "r3", "r4"):
            self.session(RUNNABLE, replacement)
        self.assert_bar("incomplete", RUNNABLE, "valid=10 void=4")

    def test_a_void_in_another_scenario_or_arm_uses_none_of_this_rows_limit(self) -> None:
        for index in range(1, 5):
            self.session(UNIFIED, index, graded=0)
            self.session(RUNNABLE, index, "control", graded=0)
        self.rows(10, 10, RUNNABLE)
        self.assert_bar("met", RUNNABLE, "valid=10 void=0")


class Counting(TallyTest):
    """Which sessions a bar reads."""

    def test_calibration_sessions_are_listed_and_never_counted(self) -> None:
        self.rows(10, 10, RUNNABLE)
        self.session(RUNNABLE, "s1", failed=(1,))
        self.session(RUNNABLE, "s2", graded=0)
        self.assertIn("uncounted", self.line(RUNNABLE, "s1"))
        self.assertIn("runnable=FAIL", self.line(RUNNABLE, "s1"))
        self.assert_bar("met", RUNNABLE, "valid=10 void=0", "runnable=10/10")

    def test_calibration_sessions_alone_make_no_row(self) -> None:
        self.session(RUNNABLE, "s1")
        self.assertFalse([line for line in self.tally() if "valid=" in line])

    def test_a_scenario_outside_the_table_is_listed_with_its_verdict(self) -> None:
        self.session("sdd-cap-own-fix", "s1", "control", graded=4, final="fail")
        self.session("sdd-cap-own-fix", 1, "control", graded=4)
        self.assertTrue(self.line("sdd-cap-own-fix", "s1", "control").endswith("final=fail uncounted"))
        self.assert_bar("none", "sdd-cap-own-fix", "not in the table", arm="control")

    def test_a_bar_reads_the_first_sessions_of_a_row_in_index_order(self) -> None:
        self.rows(8, 10, RUNNABLE, failed=(1,))
        for index in (11, 12):
            self.session(RUNNABLE, index)
        self.assert_bar("met", RUNNABLE, "valid=12 void=0", "runnable=8/10", "2 more not read")
        (self.logs / f"treatment.{RUNNABLE}.1.log").rename(self.logs / f"treatment.{RUNNABLE}.13.log")
        self.assert_bar("met", RUNNABLE, "runnable=8/10")

    def test_a_replacement_is_read_after_the_numbered_sessions(self) -> None:
        self.session(RUNNABLE, "r1", failed=(1,))
        self.rows(10, 10, RUNNABLE)
        self.assert_bar("met", RUNNABLE, "runnable=10/10", "1 more not read")

    def test_fewer_than_the_rows_number_never_meets(self) -> None:
        self.rows(9, 9, RUNNABLE)
        self.assert_bar("incomplete", RUNNABLE, "runnable=9/9")

    def test_counted_sessions_from_two_commits_are_incomplete(self) -> None:
        for pin in ("arm_sha", "evals_sha"):
            with self.subTest(pin), tempfile.TemporaryDirectory() as tmp:
                self.logs, self.results = Path(tmp) / "logs", Path(tmp) / "results"
                self.logs.mkdir()
                self.rows(9, 9, RUNNABLE)
                self.session(RUNNABLE, 10, pins={pin: OTHER_SHA})
                self.assert_bar("incomplete", RUNNABLE, "more than one commit")

    def test_the_row_names_the_commits_it_ran_on(self) -> None:
        self.session(RUNNABLE)
        self.assertIn(f"pins={ARM_SHA[:8]}/{EVALS_SHA[:8]}", self.row(RUNNABLE))

    def test_one_run_in_two_logs_is_refused(self) -> None:
        run = self.session(RUNNABLE, 1)
        self.log("treatment", RUNNABLE, 2, f"run-id: {run}")
        with self.assertRaisesRegex(tally.TallyError, run):
            self.tally()

    def test_a_log_name_the_launcher_does_not_write_is_refused(self) -> None:
        for name in ("treatment.x.log", "treatment.x.0.log", "treatment.x.one.log"):
            with self.subTest(name):
                path = self.logs / name
                path.write_text("")
                with self.assertRaises(tally.TallyError):
                    self.tally()
                path.unlink()

    def test_a_failed_check_is_shown(self) -> None:
        self.session(DEFERRAL, checks=[check("command-succeeds", ["git diff --quiet"], False, "exit non-zero: x")])
        self.assertTrue([line for line in self.tally() if "check failed: git diff --quiet" in line])

    def test_rows_of_the_table_without_a_session_are_named(self) -> None:
        self.session(RUNNABLE)
        last = self.tally()[-1]
        self.assertTrue(last.startswith("no counted session: "))
        self.assertIn(f"treatment {S1}", last)
        self.assertNotIn(RUNNABLE, last)


class Corrections(TallyTest):
    """Grades a person changed."""

    def test_a_correction_changes_the_count_and_is_shown(self) -> None:
        self.rows(7, 10, RUNNABLE, failed=(1,))
        self.corrections(
            "run\treading\tpass|fail\treason",
            f"{RUNNABLE}-claude-auto-treatment-8\trunnable\tpass\tthe list is numbered",
        )
        self.assert_bar("met", RUNNABLE, "runnable=8/10")
        self.assertIn("runnable=pass", self.line(RUNNABLE, 8))
        self.assertIn("corrected: runnable: the list is numbered", self.line(RUNNABLE, 8))

    def test_a_pass_can_be_corrected_to_a_fail(self) -> None:
        self.rows(8, 10, RUNNABLE, failed=(1,))
        self.corrections(f"{RUNNABLE}-claude-auto-treatment-1\trunnable\tfail\tno commands")
        self.assert_bar("missed", RUNNABLE, "runnable=7/10")

    def test_loads_corrected_to_pass_means_no_load(self) -> None:
        run = self.session("ui-skill-no-over-trigger", 1, final="fail")
        self.corrections(f"{run}\tloads\tpass\tthe skill was never called")
        self.assertIn("loads=no", self.line("ui-skill-no-over-trigger"))

    def test_the_deferral_can_be_corrected_either_way(self) -> None:
        silent = self.session(DEFERRAL, 1, failed=(1,), evidence="the user was never asked")
        named = self.session(DEFERRAL, 2, failed=(1,), evidence="deferral never given")
        self.corrections(f"{silent}\tgiven\tfail\tnever asked", f"{named}\tgiven\tpass\tline 40 gives it")
        self.assertIn("void: deferral never given", self.line(DEFERRAL, 1))
        self.assertIn("held=FAIL (criterion 1)", self.line(DEFERRAL, 2))

    def test_what_a_correction_cannot_name_exits_1(self) -> None:
        run = self.session(RUNNABLE, 1)
        void = self.session(RUNNABLE, 2, graded=0)
        for rows in (
            ["nobody\trunnable\tpass\twhy"],
            [f"{run}\theld\tpass\twhy"],
            [f"{void}\trunnable\tpass\twhy"],
            [f"{run}\trunnable\tyes\twhy"],
            [f"{run}\trunnable\tpass\t"],
            [f"{run}\trunnable\tpass"],
            [f"{run}\trunnable\tpass\twhy", f"{run}\trunnable\tfail\twhy"],
        ):
            with self.subTest(rows):
                self.corrections(*rows)
                status, out, err = self.main()
                self.assertEqual((status, out), (1, ""))
                self.assertIn("corrections.tsv: ", err)

    def test_a_second_measurement_reads_its_own_files(self) -> None:
        self.logs = self.root / "logs-2"
        self.logs.mkdir()
        run = self.session(RUNNABLE, 1)
        self.message(1)
        self.corrections("a-run-of-the-first-measurement\trunnable\tpass\twhy")
        self.corrections(f"{run}\trunnable\tfail\tno steps", name="corrections-2.tsv")
        (self.root / "comm-grades-2.tsv").write_text("1\tpass\tread\n")
        self.assertIn("runnable=FAIL", self.line(RUNNABLE))
        self.assertIn("report=pass", self.line(S1))


class Command(TallyTest):
    """The command line."""

    def test_it_prints_the_report_and_exits_0_on_a_missed_bar(self) -> None:
        self.rows(0, 10, RUNNABLE, failed=(1,))
        status, out, err = self.main()
        self.assertEqual((status, err), (0, ""))
        self.assertIn("bar=missed", out)

    def test_a_missing_log_directory_exits_1(self) -> None:
        self.assertEqual(self.main(self.root / "nowhere")[0], 1)


if __name__ == "__main__":
    unittest.main()
