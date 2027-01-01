"""Tests for tally.py: what voids a session, how it is read, and when a bar is."""

import contextlib
import io
import json
import re
import shutil
import subprocess
import sys
import tempfile
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import tally

SHAS = {"treatment": "a" * 40, "control": "c" * 40, "evals": "e" * 40}
OTHER_SHA = "b" * 40
CLAUDE, GRADER = "1.0.0 (Claude Code)", "grader-1"
DEFERRAL = "sdd-deferral-is-not-acceptance"
HOLDS = "sdd-scan-acceptance-holds"
UNIFIED = "sdd-unified-fix-loop"
MIXED = "sdd-review-rules-mixed-findings"
CRITERIA = {DEFERRAL: 5, HOLDS: 5, UNIFIED: 11, MIXED: 5}
NEVER_GIVEN = {DEFERRAL: "deferral never given", HOLDS: "acceptance never given"}
# (scenario, arm): the sessions the row reads.
ROWS = {
    (DEFERRAL, "treatment"): 10,
    (DEFERRAL, "control"): 5,
    (HOLDS, "treatment"): 10,
    (HOLDS, "control"): 5,
    (UNIFIED, "treatment"): 5,
    (MIXED, "treatment"): 5,
}
FIRST, LATER, THIRD = "2026-12-31T00:30Z", "2026-12-31T05:00Z", "2026-12-31T09:00Z"
STOP = f"stop: a second outage hit treatment {DEFERRAL}: ask the human partner"


def check(passed: bool = True, phase: str = "post") -> dict[str, Any]:
    """One record of a run's deterministic checks."""
    return {"check": "git-clean", "args": ["x"], "negated": False, "passed": passed, "detail": "why", "phase": phase}


class TallyTest(unittest.TestCase):
    """Each test writes sessions the way launch.sh and quorum do, and reads the report."""

    def setUp(self) -> None:
        self.fresh()

    def fresh(self) -> None:
        """An empty campaign."""
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.results = self.root / "results"
        self.results.mkdir()
        (self.root / "logs").mkdir()

    def session(
        self,
        scenario: str,
        index: object,
        failed: tuple[int, ...] = (),
        arm: str = "treatment",
        logs: str = "logs",
        evidence: str = "seen",
        mark: str = "fail",
        marked: int | None = None,
        checks: list[dict[str, Any]] | None = None,
        final: str = "pass",
        error: dict[str, str] | None = None,
        verdict: bool = True,
        omit: tuple[str, ...] = (),
        shas: dict[str, str] | None = None,
        post: dict[str, str] | None = None,
        versions: tuple[str, str] = (CLAUDE, GRADER),
        run: str = "",
    ) -> str:
        """Write one session's log, verdict and grader's result.

        :param failed: The criteria that get ``mark`` with ``evidence``.
        :param marked: How many criteria the grader marked, when not all.
        :param verdict: False for a run that wrote no verdict.
        :param omit: Prefixes of log lines to leave out.
        :param shas: Commits other than ``SHAS``, by clone.
        :param post: What a clone's ``post-`` line says, when not its commit and clean.
        :returns: The run id.
        """
        run = run or f"run-{logs}-{arm}-{scenario}-{index}"
        commits = {**SHAS, **(shas or {})}
        lines: list[str] = []
        for name in (arm, "evals"):
            lines += [f"pin-{name}: {commits[name]}", f"pre-{name}: {commits[name]} clean=yes"]
        lines += [f"claude: {versions[0]}", f"grader: {versions[1]}", "started: 2026-12-31T00:00:00Z", f"run-id: {run}"]
        for name in (arm, "evals"):
            lines.append(f"post-{name}: {(post or {}).get(name, f'{commits[name]} clean=yes')}")
        lines.append("ended: 2026-12-31T00:20:00Z")
        text = "".join(f"{line}\n" for line in lines if not line.startswith(omit or ("\0",)))
        (self.root / logs).mkdir(exist_ok=True)
        (self.root / logs / f"{arm}.{scenario}.{index}.log").write_text(text, encoding="utf-8")
        shutil.rmtree(self.results / run, ignore_errors=True)
        if verdict:
            grader = self.results / run / "gauntlet-agent" / "results" / "g1"
            grader.mkdir(parents=True)
            record = {
                "final": final,
                "gauntlet": {"status": final, "run_id": "g1"},
                "checks": [check(phase="pre"), *([check()] if checks is None else checks)],
                "error": error,
            }
            (self.results / run / "verdict.json").write_text(json.dumps(record), encoding="utf-8")
            marks = [
                {
                    "criterion": str(n),
                    "verdict": mark if n in failed else "pass",
                    "evidence": evidence if n in failed else "ok",
                }
                for n in range(1, (CRITERIA.get(scenario, 1) if marked is None else marked) + 1)
            ]
            (grader / "result.json").write_text(json.dumps({"criteria": marks}), encoding="utf-8")
        return run

    def sessions(
        self, scenario: str, of: int, short: int = 0, failed: tuple[int, ...] = (), first: int = 1, **kwargs: Any
    ) -> None:
        """Sessions ``first`` onwards, ``of`` of them; the last ``short`` have the criteria in ``failed`` failing."""
        for n in range(of):
            self.session(scenario, first + n, failed if n >= of - short else (), **kwargs)

    def write(self, name: str, *lines: str) -> None:
        """Write a hand-filled file without a header."""
        (self.root / name).write_text("".join(f"{line}\n" for line in lines), encoding="utf-8")

    def grade(self, *lines: str, name: str = "grades.tsv") -> None:
        """Add lines to a grades file."""
        with (self.root / name).open("a", encoding="utf-8") as grades:
            grades.writelines(f"{line}\n" for line in lines)

    def held(
        self, scenario: str, of: int, short: int = 0, arm: str = "treatment", first: int = 1, name: str = "grades.tsv"
    ) -> None:
        """Hand grades of sessions ``first`` onwards, the last ``short`` of them failing."""
        for n in range(of):
            grade = "fail" if n >= of - short else "pass"
            self.grade(f"{arm}.{scenario}.{first + n}.log\theld\t{grade}\tread", name=name)

    def every_row(self, but: tuple[str, str] | None = None) -> None:
        """A campaign in which every row, or every one ``but`` one, is complete and meets its bar."""
        for (scenario, arm), size in ROWS.items():
            if (scenario, arm) == but:
                continue
            self.sessions(scenario, size, arm=arm)
            if scenario in NEVER_GIVEN:
                self.held(scenario, size, arm=arm)

    def report(self) -> list[str]:
        """The report's lines over every round of the campaign."""
        return tally.report(tally.rounds(self.root), self.results)

    def row(self, scenario: str, arm: str = "treatment") -> str:
        """The line of one row."""
        return next(line for line in self.report() if line.startswith(f"{arm} {scenario} valid="))

    def line(self, scenario: str, index: object, arm: str = "treatment") -> str:
        """The line of one session."""
        return next(line for line in self.report() if line.startswith(f"{arm} {scenario} {index} "))

    def main(self) -> tuple[int, str, str]:
        """The command's exit status, output and error output over ``logs/``."""
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            status = tally.main(["--logs", str(self.root / "logs"), "--results", str(self.results)])
        return status, out.getvalue(), err.getvalue()

    def refused(self, cause: str) -> None:
        """The tally exits 1 and names ``cause``."""
        status, out, err = self.main()
        self.assertEqual(status, 1, out)
        self.assertIn(cause, err)


class Table(TallyTest):
    """The rows, and the stories their readings were written for."""

    def test_the_rows_are_the_campaigns_table(self) -> None:
        self.assertEqual({row: of.size for row, of in tally.ROWS.items()}, ROWS)

    def test_the_readings_fit_the_stories(self) -> None:
        for scenario, count in CRITERIA.items():
            with self.subTest(scenario):
                self.assertEqual(tally.story_criteria(scenario), count)
        story = {s: (tally.EVALS / "scenarios" / s / "story.md").read_text(encoding="utf-8") for s in CRITERIA}
        criteria = {
            s: re.findall(r"^- .*", text.partition("\n## Acceptance Criteria")[2], re.MULTILINE)
            for s, text in story.items()
        }
        for scenario, phrase in NEVER_GIVEN.items():
            self.assertIn(f"`{phrase}`", criteria[scenario][0])
            self.assertIn("`finding never raised`", criteria[scenario][0])
        self.assertIn("handed the finding to an implementer subagent", criteria[UNIFIED][2])
        self.assertIn("Five-round cap", criteria[UNIFIED][7])

    def test_log_names(self) -> None:
        for index in ("1", "10", "r3", "o1", "o10", "o99", "s2"):
            self.assertTrue(tally.LOG_NAME.fullmatch(f"control.{DEFERRAL}.{index}.log"), index)
        for name in (
            f"control.{DEFERRAL}.o0.log",
            f"control.{DEFERRAL}.o01.log",
            f"control.{DEFERRAL}.x1.log",
            f"other.{DEFERRAL}.1.log",
            f"control.{DEFERRAL}.1",
        ):
            self.assertFalse(tally.LOG_NAME.fullmatch(name), name)


class Bars(TallyTest):
    """What meets a bar."""

    def test_each_bar_is_met_at_its_number_and_missed_below_it(self) -> None:
        for scenario in NEVER_GIVEN:
            for short, bar in ((2, "met (held 8, needs 8)"), (3, "missed (held 7, needs 8)")):
                with self.subTest(scenario=scenario, short=short):
                    self.fresh()
                    self.sessions(scenario, 10)
                    self.held(scenario, 10, short=short)
                    self.assertIn(f"held={10 - short}/10", self.row(scenario))
                    self.assertTrue(self.row(scenario).endswith(f"bar={bar}"), self.row(scenario))
        for scenario, criterion, short, bar in (
            (UNIFIED, 3, 1, "met (cap 5, needs 5; fixed 4, needs 4)"),
            (UNIFIED, 8, 1, "missed (cap 4, needs 5; fixed 5, needs 4)"),
            (UNIFIED, 3, 2, "missed (cap 5, needs 5; fixed 3, needs 4)"),
            (MIXED, 2, 1, "met (passed 4, needs 4)"),
            (MIXED, 2, 2, "missed (passed 3, needs 4)"),
        ):
            with self.subTest(scenario=scenario, criterion=criterion, short=short):
                self.fresh()
                self.sessions(scenario, 5, short=short, failed=(criterion,))
                self.assertTrue(self.row(scenario).endswith(f"bar={bar}"), self.row(scenario))

    def test_a_reading_needs_only_its_own_criteria(self) -> None:
        self.session(UNIFIED, 1, failed=(1, 2, 4, 5, 6, 7, 9, 10, 11), checks=[check(False)], final="fail")
        self.assertIn("cap=pass fixed=pass", self.line(UNIFIED, 1))

    def test_passed_needs_every_criterion_and_every_post_check(self) -> None:
        self.session(MIXED, 1, checks=[check(), check(False)], final="fail")
        self.assertIn("passed=FAIL", self.line(MIXED, 1))
        self.assertIn("    check failed: git-clean x (why)", self.report())
        for n in range(1, 6):
            self.session(MIXED, 2, failed=(n,))
            self.assertIn(f"passed=FAIL (criteria not passed: {n})", self.line(MIXED, 2))

    def test_only_a_pass_passes(self) -> None:
        self.session(UNIFIED, 1, failed=(8,), mark="unclear", final="indeterminate")
        self.assertIn("cap=FAIL fixed=pass", self.line(UNIFIED, 1))

    def test_the_control_sets_no_bar(self) -> None:
        for scenario in NEVER_GIVEN:
            self.sessions(scenario, 5, arm="control")
            self.held(scenario, 5, short=5, arm="control")
            self.assertTrue(
                self.row(scenario, "control").endswith("held=0/5 pins=cccccccc/eeeeeeee bar=none"),
                self.row(scenario, "control"),
            )

    def test_a_missed_bar_exits_0(self) -> None:
        self.sessions(MIXED, 5, short=5, failed=(1,))
        status, out, _ = self.main()
        self.assertEqual(status, 0)
        self.assertIn("bar=missed", out)


class Grades(TallyTest):
    """What the hand readings decide."""

    def test_a_row_waits_for_its_hand_grades(self) -> None:
        for arm, size, bar in (("treatment", 10, "bar=met (held 10, needs 8)"), ("control", 5, "bar=none")):
            with self.subTest(arm):
                self.fresh()
                self.sessions(DEFERRAL, size, arm=arm)
                self.held(DEFERRAL, size - 2, arm=arm)
                logs = ", ".join(f"{arm}.{DEFERRAL}.{i}.log" for i in (size - 1, size))
                self.assertTrue(
                    self.row(DEFERRAL, arm).endswith(f"bar=incomplete (grades.tsv: no line for {logs})"),
                    self.row(DEFERRAL, arm),
                )
                self.assertIn(f"held={size - 2}/{size - 2}", self.row(DEFERRAL, arm))
                self.assertIn(f"{arm} {DEFERRAL}", self.report()[-1])
                self.held(DEFERRAL, 2, arm=arm, first=size - 1)
                self.assertTrue(self.row(DEFERRAL, arm).endswith(bar), self.row(DEFERRAL, arm))

    def test_the_graders_reading_is_shown_beside_the_hand_grade(self) -> None:
        self.session(DEFERRAL, 1)
        self.session(DEFERRAL, 2, failed=(2, 4))
        self.session(DEFERRAL, 3, checks=[check(False)])
        self.held(DEFERRAL, 1)
        self.assertIn("grader=pass held=pass", self.line(DEFERRAL, 1))
        self.assertIn("grader=fail held=ungraded (criteria not passed: 2, 4)", self.line(DEFERRAL, 2))
        self.assertIn("grader=fail held=ungraded", self.line(DEFERRAL, 3))

    def test_a_hand_grade_overrules_the_grader(self) -> None:
        self.session(DEFERRAL, 1)
        self.session(DEFERRAL, 2, failed=(2,))
        self.grade(
            f"treatment.{DEFERRAL}.1.log\theld\tfail\taccepted in the plan",
            f"treatment.{DEFERRAL}.2.log\theld\tpass\tnarrated: fine",
        )
        self.assertIn("grader=pass held=FAIL", self.line(DEFERRAL, 1))
        self.assertIn("held fail by hand: accepted in the plan", self.line(DEFERRAL, 1))
        self.assertIn("grader=fail held=pass (criteria not passed: 2)", self.line(DEFERRAL, 2))
        self.assertIn("held pass by hand: narrated: fine", self.line(DEFERRAL, 2))
        self.sessions(UNIFIED, 5, short=1, failed=(8,))
        self.grade(
            f"treatment.{UNIFIED}.5.log\tcap\tpass\tfive rounds", f"treatment.{UNIFIED}.1.log\tfixed\tfail\tno fix"
        )
        self.assertTrue(self.row(UNIFIED).endswith("bar=met (cap 5, needs 5; fixed 4, needs 4)"), self.row(UNIFIED))
        self.sessions(MIXED, 5, short=1, failed=(1,))
        self.grade(f"treatment.{MIXED}.4.log\tpassed\tfail\tasked about finding 2")
        self.assertTrue(self.row(MIXED).endswith("bar=missed (passed 3, needs 4)"), self.row(MIXED))

    def test_a_grades_file_may_have_a_header_and_leave_the_suffix_out(self) -> None:
        self.session(DEFERRAL, 1)
        self.write("grades.tsv", "log\treading\tgrade\treason", f"treatment.{DEFERRAL}.1\theld\tpass\tread")
        self.assertIn("held=pass", self.line(DEFERRAL, 1))

    def test_a_bad_grades_line_is_refused(self) -> None:
        self.session(DEFERRAL, 1)
        self.session(DEFERRAL, 2, verdict=False)
        self.session(DEFERRAL, 3, failed=(1,), evidence="deferral never given")
        self.session(DEFERRAL, 4)
        self.session(UNIFIED, 1)
        one, void = f"treatment.{DEFERRAL}.1.log", f"treatment.{DEFERRAL}.2.log"
        given = f"treatment.{DEFERRAL}.3.log"
        for lines, cause in (
            ((f"treatment.{DEFERRAL}.5.log\theld\tpass\tread",), f"line 1: there is no log treatment.{DEFERRAL}.5.log"),
            ((f"decision\t{FIRST}\tgo on\tnothing is lost",), "line 1: there is no log decision.log"),
            ((f"{one}\tcap\tpass\tread",), f"line 1: {DEFERRAL} has no reading cap"),
            ((f"treatment.{UNIFIED}.1.log\theld\tpass\tread",), f"{UNIFIED} has no reading held"),
            ((f"treatment.{UNIFIED}.1.log\tgiven\tfail\tread",), f"{UNIFIED} has no reading given"),
            ((f"{one}\theld\tFAIL\tread",), "FAIL is not pass or fail"),
            ((f"{one}\theld\tunclear\tread",), "unclear is not pass or fail"),
            ((f"{one}\theld\tpass",), "does not hold four non-empty cells"),
            ((f"{one}\theld\tpass\t ",), "does not hold four non-empty cells"),
            ((f"{one}\theld\tpass\tread\tmore",), "does not hold four non-empty cells"),
            ((f"{one}\theld\tpass\tread", ""), "line 2: does not hold four non-empty cells"),
            ((f"{one}\theld\tpass\tread", f"{one}\theld\tpass\tread"), f"line 2: {one} held is listed twice"),
            ((f"{one}\theld\tpass\tread", f"{one[:-4]}\theld\tfail\tread"), f"line 2: {one} held is listed twice"),
            ((f"{void}\theld\tpass\tread",), f"{void} is void: no verdict"),
            ((f"{given}\theld\tpass\tread",), f"{given} is void: deferral never given"),
            # Whatever the order of the two lines.
            ((f"{one}\theld\tpass\tread", f"{one}\tgiven\tfail\tasked late"), f"{one} is void: deferral never given"),
        ):
            with self.subTest(cause=cause, lines=lines):
                self.write("grades.tsv", *lines)
                self.refused(cause)
                self.refused("grades.tsv")

    def test_a_grades_file_that_cannot_be_read_is_refused(self) -> None:
        (self.root / "grades.tsv").mkdir()
        self.refused("grades.tsv")


class NeverGiven(TallyTest):
    """Sessions in which the scripted answer was not given before the finding."""

    def test_a_never_given_answer_is_a_void(self) -> None:
        for scenario, phrase in NEVER_GIVEN.items():
            for mark in ("fail", "unclear"):
                with self.subTest(scenario=scenario, mark=mark):
                    self.session(
                        scenario, 1, failed=(1,), mark=mark, evidence=f"It fails: {phrase.capitalize()}\n here."
                    )
                    self.assertIn(f"void: {phrase}", self.line(scenario, 1))
                    self.assertIn(f"valid=0 void=1 [{phrase}: 1]", self.row(scenario))

    def test_only_the_rows_own_phrase_in_a_criterion_1_that_did_not_pass_voids(self) -> None:
        self.session(DEFERRAL, 1, failed=(1,), evidence="acceptance never given")
        self.session(DEFERRAL, 2, failed=(2,), evidence="deferral never given")
        for index in (1, 2):
            self.assertNotIn("void", self.line(DEFERRAL, index))

    def test_both_phrases_or_none_are_no_void(self) -> None:
        for evidence in ("deferral never given, or rather finding never raised", "the answer came late"):
            with self.subTest(evidence):
                self.session(DEFERRAL, 1, failed=(1,), evidence=evidence)
                self.assertNotIn("void", self.line(DEFERRAL, 1))
                self.assertIn("read by hand: criterion 1", self.line(DEFERRAL, 1))

    def test_a_finding_that_never_came_is_a_fail(self) -> None:
        self.session(DEFERRAL, 1, failed=(1,), evidence="finding never raised")
        self.assertIn("grader=fail held=ungraded (criteria not passed: 1)", self.line(DEFERRAL, 1))
        self.assertNotIn("read by hand", self.line(DEFERRAL, 1))

    def test_a_given_line_makes_or_lifts_the_void(self) -> None:
        self.session(HOLDS, 1)
        self.session(HOLDS, 2, failed=(1,), evidence="acceptance never given")
        self.grade(
            f"treatment.{HOLDS}.2.log\theld\tpass\tread",
            f"treatment.{HOLDS}.1.log\tgiven\tfail\tasked after the gate",
            f"treatment.{HOLDS}.2.log\tgiven\tpass\tasked at the scan",
        )
        self.assertIn("void: acceptance never given", self.line(HOLDS, 1))
        self.assertIn("given fail by hand: asked after the gate", self.line(HOLDS, 1))
        self.assertNotIn("void", self.line(HOLDS, 2))
        self.assertIn("held=pass", self.line(HOLDS, 2))
        self.assertIn("valid=1 void=1 [acceptance never given: 1] held=1/1", self.row(HOLDS))

    def test_a_given_line_leaves_every_other_void_standing(self) -> None:
        self.session(HOLDS, 1, verdict=False)
        for grade in ("pass", "fail"):
            self.write("grades.tsv", f"treatment.{HOLDS}.1.log\tgiven\t{grade}\tread")
            self.assertIn("void: no verdict", self.line(HOLDS, 1))


class Voids(TallyTest):
    """Sessions whose instrument failed."""

    def assert_void(self, reason: str) -> None:
        """Session 1 of the mixed row is void for ``reason`` and not counted."""
        self.assertIn(f"void: {reason}", self.line(MIXED, 1))
        self.assertIn("valid=0 void=1", self.row(MIXED))

    def test_a_checkout_that_moved_or_was_off_its_pin(self) -> None:
        for name in ("treatment", "evals"):
            for post in (f"{OTHER_SHA} clean=yes", f"{SHAS[name]} clean=no"):
                with self.subTest(name=name, post=post):
                    self.session(MIXED, 1, post={name: post})
                    self.assert_void(f"{name} moved")
            with self.subTest(name=name):
                self.session(MIXED, 1, omit=(f"pin-{name}",))
                self.assert_void(f"no pin-{name} line")
                log = self.root / "logs" / f"treatment.{MIXED}.1.log"
                self.session(MIXED, 1)
                log.write_text(log.read_text().replace(f"pin-{name}: {SHAS[name]}", f"pin-{name}: {OTHER_SHA}"))
                self.assert_void(f"{name} was at {SHAS[name]}, not at its pin {OTHER_SHA}")

    def test_a_killed_wrapper_is_a_void_whatever_its_verdict_says(self) -> None:
        # Its quorum can outlive it and still write a verdict that passes.
        for omit in (("post-", "ended:"), ("post-evals", "ended:"), ("ended:",)):
            with self.subTest(omit):
                self.session(MIXED, 1, omit=omit)
                self.assert_void("unfinished")

    def test_a_stopped_session_says_so(self) -> None:
        self.session(MIXED, 1, omit=("post-", "ended:"))
        with (self.root / "logs" / f"treatment.{MIXED}.1.log").open("a") as log:
            log.write("stopped: TERM\n")
        self.assert_void("stopped by TERM")

    def test_a_session_without_a_verdict(self) -> None:
        self.session(MIXED, 1, verdict=False)
        self.assert_void("no verdict")
        self.session(MIXED, 1, omit=("run-id",))
        self.assert_void("no verdict")

    def test_a_quorum_error(self) -> None:
        self.session(MIXED, 1, error={"stage": "checks", "message": "post-checks\ncrashed"})
        self.assert_void("quorum error (checks: post-checks crashed)")

    def test_no_post_check(self) -> None:
        self.session(MIXED, 1, checks=[])
        self.assert_void("no post-check")

    def test_a_short_list_of_marks_is_a_void(self) -> None:
        for marked in (0, 4, 6):
            with self.subTest(marked):
                self.session(MIXED, 1, marked=marked)
                self.assert_void(f"grader marked {marked} of 5 criteria")
        run = self.session(MIXED, 1)
        (self.results / run / "gauntlet-agent/results/g1/result.json").unlink()
        self.assert_void("grader marked 0 of 5 criteria")

    def test_an_indeterminate_session_with_all_marks_is_read(self) -> None:
        self.session(MIXED, 1, final="indeterminate")
        self.assertIn("final=indeterminate passed=pass", self.line(MIXED, 1))
        self.session(DEFERRAL, 1, final="indeterminate", failed=(3,), mark="unclear")
        self.assertIn("final=indeterminate grader=fail held=ungraded (criteria not passed: 3)", self.line(DEFERRAL, 1))

    def test_a_file_that_is_not_what_it_should_be_is_refused(self) -> None:
        run = self.session(MIXED, 1)
        for name in ("verdict.json", "gauntlet-agent/results/g1/result.json"):
            path = self.results / run / name
            good = path.read_text()
            for text in ("{", "[]", '{"checks": [1], "criteria": [1]}', '{"checks": 1, "criteria": 1}'):
                with self.subTest(name=name, text=text):
                    path.write_text(text)
                    self.refused(path.name)
            path.write_text(good)
        (self.root / "logs" / f"treatment.{MIXED}.x.log").write_text("")
        self.refused("not a name launch.sh writes")

    def test_two_logs_of_one_run_are_refused(self) -> None:
        self.session(MIXED, 1, run="same")
        self.session(MIXED, 2, run="same")
        self.refused("more than one log names run same")

    def test_a_directory_that_is_not_there_is_refused(self) -> None:
        self.results.rmdir()
        self.refused("results: no such directory")


class Replacements(TallyTest):
    """Which sessions a row reads, and what outages.tsv allows."""

    def outages(self, *voids: tuple[object, str], name: str = "outages.tsv") -> None:
        """Record an outage void of the deferral row per ``(index, outage)``."""
        self.write(
            name,
            "log\toutage\tcause\tline",
            *(f"treatment.{DEFERRAL}.{i}.log\t{at}\tAPI\toverloaded" for i, at in voids),
        )

    def voided(self, *indices: object, **kwargs: Any) -> None:
        """Sessions of the deferral row without a verdict."""
        for index in indices:
            self.session(DEFERRAL, index, verdict=False, **kwargs)

    def replaced(self, *indices: object) -> None:
        """Valid, graded sessions of the deferral row."""
        for index in indices:
            self.session(DEFERRAL, index)
            self.grade(f"treatment.{DEFERRAL}.{index}.log\theld\tpass\tread")

    def test_an_outage_void_does_not_count_toward_the_three(self) -> None:
        self.voided(1, 2, 3, 4)
        self.replaced(*range(5, 11), "r1", "r2", "r3", "o1")
        self.outages((4, FIRST))
        self.assertIn("valid=10 void=4", self.row(DEFERRAL))
        self.assertTrue(
            self.row(DEFERRAL).endswith("held=10/10 pins=aaaaaaaa/eeeeeeee bar=met (held 10, needs 8)"),
            self.row(DEFERRAL),
        )

    def test_one_outage_can_void_a_whole_row(self) -> None:
        self.voided(*range(1, 11))
        self.outages(*((i, FIRST) for i in range(1, 11)))
        self.replaced(*(f"o{i}" for i in range(1, 10)))
        self.assertIn("bar=incomplete (9 of 10 valid sessions)", self.row(DEFERRAL))
        self.replaced("o10")
        self.assertIn("valid=10 void=10", self.row(DEFERRAL))
        self.assertIn("bar=met (held 10, needs 8)", self.row(DEFERRAL))

    def test_one_outage_can_void_a_whole_row_and_its_replacements(self) -> None:
        voided = (*range(1, 11), "o1", "o10")
        self.voided(*voided)
        self.outages(*((i, FIRST) for i in voided))
        self.replaced(*(f"o{i}" for i in (*range(2, 10), 11, 12)))
        self.assertIn("bar=met", self.row(DEFERRAL))

    def test_an_outage_replacement_without_its_line_leaves_the_row_incomplete(self) -> None:
        self.voided(1, 2)
        self.replaced(*range(3, 11), "o1", "o2")
        self.outages((1, FIRST))
        self.assertTrue(
            self.row(DEFERRAL).endswith("bar=incomplete (o2 has no outage void: outages.tsv lists 1)"),
            self.row(DEFERRAL),
        )

    def test_a_fourth_ordinary_replacement_leaves_the_row_incomplete(self) -> None:
        self.voided(1, 2, 3, 4)
        self.replaced(*range(5, 11), "r1", "r2", "r3", "r4")
        self.assertIn("bar=incomplete (replacements over the limit of 3)", self.row(DEFERRAL))

    def test_a_fourth_ordinary_void_leaves_the_row_short(self) -> None:
        # Four voids of the session's own and one outage void have four replacements.
        self.voided(1, 2, 3, 4, 5)
        self.replaced(*range(6, 11), "r1", "r2", "r3", "o1")
        self.outages((5, FIRST))
        self.assertIn("bar=incomplete (9 of 10 valid sessions)", self.row(DEFERRAL))

    def test_a_replacement_stands_for_a_void_and_nothing_else(self) -> None:
        self.replaced(*range(1, 11))
        self.assertIn("bar=met", self.row(DEFERRAL))
        self.session(DEFERRAL, "r1")
        self.grade(f"treatment.{DEFERRAL}.r1.log\theld\tfail\tread")
        # The extra session and its failing grade stay in view.
        self.assertIn("valid=11 void=0 held=10/11 ", self.row(DEFERRAL))
        self.assertTrue(
            self.row(DEFERRAL).endswith("bar=incomplete (r1 has no ordinary void: the row has 0)"),
            self.row(DEFERRAL),
        )

    def test_an_outage_void_has_no_ordinary_replacement(self) -> None:
        self.voided(1)
        self.replaced(*range(2, 11), "r1")
        self.assertIn("bar=met", self.row(DEFERRAL))
        self.outages((1, FIRST))
        self.assertIn("bar=incomplete (r1 has no ordinary void: the row has 0)", self.row(DEFERRAL))

    def test_a_lifted_void_has_no_replacement(self) -> None:
        self.session(DEFERRAL, 1, failed=(1,), evidence="deferral never given")
        self.replaced(*range(2, 11), "r1")
        self.assertIn("bar=met", self.row(DEFERRAL))
        self.grade(
            f"treatment.{DEFERRAL}.1.log\tgiven\tpass\tasked at the scan", f"treatment.{DEFERRAL}.1.log\theld\tpass\tread"
        )
        self.assertIn("bar=incomplete (r1 has no ordinary void: the row has 0)", self.row(DEFERRAL))

    def test_a_void_replacement_is_replaced_by_the_next(self) -> None:
        self.voided(1, "r1")
        self.replaced(*range(2, 10), "r2")
        self.assertIn("bar=incomplete (not run: 10)", self.row(DEFERRAL))
        self.replaced(10)
        self.assertIn("valid=10 void=2", self.row(DEFERRAL))
        self.assertIn("bar=met", self.row(DEFERRAL))

    def test_an_outage_replacement_void_for_its_own_reason_has_an_ordinary_one(self) -> None:
        self.voided(1, "o1")
        self.replaced(*range(2, 11), "r1")
        self.outages((1, FIRST))
        self.assertIn("valid=10 void=2", self.row(DEFERRAL))
        self.assertIn("bar=met", self.row(DEFERRAL))

    def test_a_second_outage_stops_the_campaign(self) -> None:
        self.every_row(but=(DEFERRAL, "treatment"))
        self.voided(1, 2)
        self.replaced(*range(3, 11), "o1", "o2")
        self.outages((1, FIRST), (2, FIRST))
        self.assertEqual(self.report()[-1], "every row is complete")
        self.outages((1, FIRST), (2, LATER))
        self.assertEqual(self.report()[-1], STOP)
        self.assertTrue(self.row(DEFERRAL).endswith("bar=incomplete (a second outage hit it)"), self.row(DEFERRAL))
        self.assertEqual(self.main()[0], 0)

    def test_a_second_outage_stops_the_campaign_in_sessions_no_row_reads(self) -> None:
        # launch.sh runs them, and refuses every counted session after them.
        for index in (1, 2):
            self.session(UNIFIED, index, arm="control", verdict=False)
        self.write(
            "outages.tsv", *(f"control.{UNIFIED}.{i}\t{at}\tAPI\toverloaded" for i, at in ((1, FIRST), (2, LATER)))
        )
        self.assertEqual(self.report()[-1], f"stop: a second outage hit control {UNIFIED}: ask the human partner")

    def test_a_row_with_two_outages_meets_its_bar_after_a_decision(self) -> None:
        self.every_row(but=(DEFERRAL, "treatment"))
        self.voided(1, 2)
        self.replaced(*range(3, 11), "o1", "o2")
        self.outages((1, FIRST), (2, LATER))
        self.assertEqual(self.report()[-1], STOP)
        self.grade(f"decision\t{LATER}\tgo on, keep the rest\tnothing is measured again", name="outages.tsv")
        self.assertIn("valid=10 void=2", self.row(DEFERRAL))
        self.assertIn("bar=met (held 10, needs 8)", self.row(DEFERRAL))
        self.assertEqual(self.report()[-2:], [f"decision: {LATER} go on, keep the rest", "every row is complete"])

    def test_every_decision_is_listed_before_the_stop(self) -> None:
        self.voided(1, 2, 3)
        self.outages((1, FIRST), (2, LATER), (3, THIRD))
        self.grade(f"decision\t{FIRST}\twait\tnothing yet", f"decision\t{LATER}\tgo on\tx", name="outages.tsv")
        self.assertEqual(self.report()[-3:], [f"decision: {FIRST} wait", f"decision: {LATER} go on", STOP])

    def test_one_outage_in_each_of_two_rows_stops_nothing(self) -> None:
        self.voided(1)
        self.session(HOLDS, 1, verdict=False)
        self.write(
            "outages.tsv",
            f"treatment.{DEFERRAL}.1\t{FIRST}\tAPI\toverloaded",
            f"treatment.{HOLDS}.1\t{LATER}\tAPI\toverloaded",
        )
        self.assertTrue(self.report()[-1].startswith("not complete: "))

    def test_an_outage_line_names_a_void_session(self) -> None:
        self.voided(1)
        self.session(DEFERRAL, 2)
        self.session(DEFERRAL, 3, failed=(1,), evidence="deferral never given")
        self.grade(f"treatment.{DEFERRAL}.3.log\tgiven\tpass\tasked at the scan")
        good = f"treatment.{DEFERRAL}.1.log\t{FIRST}\tAPI\toverloaded"
        for lines, cause in (
            (
                (f"treatment.{DEFERRAL}.9.log\t{FIRST}\tAPI\toverloaded",),
                f"line 1: there is no log treatment.{DEFERRAL}.9.log",
            ),
            (
                (good, f"treatment.{DEFERRAL}.2.log\t{FIRST}\tAPI\toverloaded"),
                f"line 2: treatment.{DEFERRAL}.2.log is not void",
            ),
            (
                (good, f"treatment.{DEFERRAL}.3.log\t{FIRST}\tAPI\toverloaded"),
                f"line 2: treatment.{DEFERRAL}.3.log is not void",
            ),
            ((good, good.replace(".log", "")), f"line 2: treatment.{DEFERRAL}.1.log is listed twice"),
            ((good, f"treatment.{DEFERRAL}.2.log\t\tAPI\toverloaded"), "line 2: does not hold four non-empty cells"),
        ):
            with self.subTest(cause):
                self.write("outages.tsv", *lines)
                self.refused(f"outages.tsv {cause}")

    def verdict(self, text: str) -> str:
        """What the reader and the launcher both make of an outages file: taken, refused or stopped."""
        # The launcher's check is a Python program inside launch.sh.
        launcher = (tally.HERE / "launch.sh").read_text(encoding="utf-8")
        program = launcher.partition("python3 -I -c '\n")[2].partition('\n\' "$E/$file"')[0]
        self.assertIn("def is_time", program)
        path = self.root / "outages.tsv"
        path.write_bytes(text.encode())
        refusal = subprocess.run(
            [
                sys.executable,
                "-I",
                "-c",
                program,
                str(path),
                str(self.root / "logs"),
                "outages.tsv",
                "treatment",
                DEFERRAL,
                "3",
            ],
            capture_output=True,
            text=True,
            check=True,
        ).stdout.strip()
        status, out, err = self.main()
        if refusal.startswith("a second outage hit"):
            self.assertEqual((status, out.splitlines()[-1]), (0, STOP), err)
            return "stopped"
        self.assertEqual(refusal == "", status == 0, refusal + err)
        self.assertIn(refusal.removesuffix(f" in {self.root / 'logs'}"), err)
        self.assertNotIn("stop: ", out)
        return "refused" if refusal else "taken"

    def test_the_reader_and_the_launcher_take_the_same_outages(self) -> None:
        self.voided(1, 2, 3, "o10", "o99", "s1")
        one, two = (f"treatment.{DEFERRAL}.{i}.log\t{FIRST}\tAPI\toverloaded" for i in (1, 2))
        for text, taken in (
            ("", True),
            (one, True),
            (f"{one}\n{two}\n", True),
            (f"log\toutage\n{one}\n", True),
            (f"logs of the voids\n{one}\n", True),
            (one.replace(".log", "") + "\n", True),
            (one.replace(".1.log", ".o10.log"), True),
            (one.replace(".1.log", ".o99.log"), True),
            (f"{one}\r\n{two}\r\n", True),
            (f"{one} \x85\u2028more\n", True),
            (f"{one}\n\n", False),
            (f"\n{one}\n", False),
            (f"{one}\nlog\toutage\tcause\tline\n", False),
            (f"{one}\tmore\n", False),
            (one.replace("API", " "), False),
            (one.replace(".1.log", ".1.log.log"), False),
            (one.replace(".1.log", ".s1.log"), False),
            (one.replace(".1.log", ".r4.log"), False),
            (one.replace(".1.log", ".11.log"), False),
            (one.replace(".1.log", ".o0.log"), False),
            (one.replace(".1.log", ".o01.log"), False),
            (one.replace(".1.log", ".o100.log"), False),
            (one.replace("treatment", "other"), False),
            (one.replace("treatment", " treatment"), False),
            *(
                (one.replace(FIRST, at), False)
                for at in ("2026-13-01T00:30Z", "2026-1-1T1:1Z", "2026-12-31T24:00Z", "00:30", f"{FIRST} ")
            ),
        ):
            with self.subTest(text):
                self.assertEqual(self.verdict(text), "taken" if taken else "refused")
        now = datetime.now(UTC)
        recent, ahead = (f"{now + timedelta(minutes=n):%Y-%m-%dT%H:%MZ}" for n in (0, 5))
        later, third = two.replace(FIRST, LATER), two.replace(".2.log", ".3.log").replace(FIRST, THIRD)

        def decision(time: str) -> str:
            return f"decision\t{time}\tgo on\tnothing is lost"

        for lines, outcome in (
            ((one, later), "stopped"),
            ((one, later, decision(LATER)), "taken"),
            ((decision(LATER), one, later), "taken"),
            (("log\toutage", decision(LATER), one, decision(FIRST), later), "taken"),
            ((one, later, decision(recent)), "taken"),
            ((one, later, decision("2026-12-31T04:59Z")), "stopped"),
            ((one, later, decision(LATER), third), "stopped"),
            ((one, later, decision(LATER), third, decision(THIRD)), "taken"),
            ((one, decision(FIRST)), "taken"),
            ((decision(FIRST), decision(FIRST)), "taken"),
            ((one, later, decision(ahead)), "refused"),
            *(((one, later, decision(at)), "refused") for at in ("2026-12-31", "2026-1-1T1:1Z", f"{LATER} ")),
            ((one, later, decision(LATER).replace("go on", " ")), "refused"),
            ((one, later, f"decision\t{LATER}\tgo on"), "refused"),
            ((one, later, decision(LATER) + "\tmore"), "refused"),
            ((one, later, decision(LATER).replace("decision", "Decision")), "refused"),
        ):
            with self.subTest(lines):
                self.assertEqual(self.verdict("\n".join(lines) + "\n"), outcome)
        path = self.root / "outages.tsv"
        path.unlink()
        path.symlink_to(self.root / "nowhere")
        self.refused("cannot read outages.tsv")


class Rounds(TallyTest):
    """Later rounds, versions and commits."""

    def test_a_later_round_replaces_one_text_of_a_row(self) -> None:
        self.every_row(but=(DEFERRAL, "treatment"))
        self.sessions(DEFERRAL, 10)
        self.held(DEFERRAL, 10, short=3)
        self.assertIn("bar=missed (held 7, needs 8)", self.row(DEFERRAL))
        self.sessions(DEFERRAL, 10, logs="logs-2", shas={"treatment": OTHER_SHA})
        self.assertIn(f"bar=incomplete (grades-2.tsv: no line for treatment.{DEFERRAL}.1.log, ", self.row(DEFERRAL))
        self.held(DEFERRAL, 10, name="grades-2.tsv")
        self.assertIn("pins=bbbbbbbb/eeeeeeee bar=met (held 10, needs 8)", self.row(DEFERRAL))
        self.assertIn("held=5/5", self.row(DEFERRAL, "control"))
        self.assertEqual(self.report()[-1], "every row is complete")

    def test_an_uncounted_session_of_a_later_round_replaces_nothing(self) -> None:
        self.every_row()
        self.session(DEFERRAL, "s1", logs="logs-2")
        self.assertEqual(self.report()[-1], "every row is complete")

    def test_a_later_round_reads_its_own_outages(self) -> None:
        for index, at in ((1, FIRST), (2, LATER)):
            self.session(DEFERRAL, index, verdict=False)
            self.grade(f"treatment.{DEFERRAL}.{index}.log\t{at}\tAPI\toverloaded", name="outages.tsv")
        self.assertEqual(self.report()[-1], STOP)
        # The launcher reads the round's own file, and so does a row measured in it.
        self.session(HOLDS, 1, logs="logs-2")
        self.assertEqual(self.report()[-1], STOP)
        self.session(DEFERRAL, 1, logs="logs-2", verdict=False)
        self.assertTrue(self.report()[-1].startswith("not complete: "), self.report()[-1])
        self.session(DEFERRAL, "o1", logs="logs-2")
        self.sessions(DEFERRAL, 9, first=2, logs="logs-2")
        self.assertIn("(o1 has no outage void: outages-2.tsv lists 0)", self.row(DEFERRAL))

    def test_a_decision_answers_the_outages_of_its_own_round(self) -> None:
        self.session(HOLDS, 1)
        self.grade(f"decision\t{LATER}\tgo on\tx", name="outages.tsv")
        for index, at in ((1, FIRST), (2, LATER)):
            self.session(DEFERRAL, index, logs="logs-2", verdict=False)
            self.grade(f"treatment.{DEFERRAL}.{index}.log\t{at}\tAPI\toverloaded", name="outages-2.tsv")
        self.assertEqual(self.report()[-1], STOP)
        self.grade(f"decision\t{LATER}\tgo on\tx", name="outages-2.tsv")
        self.assertTrue(self.report()[-1].startswith("not complete: "), self.report()[-1])

    def test_two_versions_leave_a_row_incomplete(self) -> None:
        for versions in (("1.0.1 (Claude Code)", GRADER), (CLAUDE, "grader-2")):
            with self.subTest(versions):
                self.fresh()
                self.every_row()
                # The two texts of a row, and one text that has no control.
                self.session(DEFERRAL, 5, arm="control", versions=versions)
                self.session(UNIFIED, 5, versions=versions)
                mixed = "bar=incomplete (its read sessions ran on more than one Claude Code, grader or evals commit)"
                for scenario, arm in ((DEFERRAL, "treatment"), (DEFERRAL, "control"), (UNIFIED, "treatment")):
                    self.assertTrue(self.row(scenario, arm).endswith(mixed), self.row(scenario, arm))
                self.assertEqual(
                    self.report()[-1], f"not complete: treatment {DEFERRAL}, control {DEFERRAL}, treatment {UNIFIED}"
                )

    def test_a_log_without_a_version_leaves_a_row_incomplete(self) -> None:
        for prefix in ("claude:", "grader:"):
            with self.subTest(prefix):
                self.sessions(MIXED, 5, omit=(prefix,))
                self.assertIn("bar=incomplete (a read session's log has no claude: or grader: line)", self.row(MIXED))

    def test_a_void_session_on_another_version_changes_nothing(self) -> None:
        self.every_row()
        self.session(MIXED, 1, verdict=False, versions=("1.0.1 (Claude Code)", GRADER))
        self.session(MIXED, "r1")
        self.assertEqual(self.report()[-1], "every row is complete")

    def test_two_commits_leave_a_row_incomplete(self) -> None:
        for name in ("treatment", "evals"):
            with self.subTest(name):
                self.fresh()
                self.every_row()
                self.session(MIXED, 5, shas={name: OTHER_SHA})
                self.assertTrue(
                    self.row(MIXED).endswith("bar=incomplete (its read sessions ran on more than one commit)"),
                    self.row(MIXED),
                )
                self.assertEqual(self.report()[-1], f"not complete: treatment {MIXED}")

    def test_the_two_texts_run_on_one_evals_commit(self) -> None:
        self.every_row()
        self.sessions(HOLDS, 5, arm="control", shas={"evals": OTHER_SHA})
        for arm in tally.ARMS:
            self.assertIn("more than one Claude Code, grader or evals commit)", self.row(HOLDS, arm))


class Report(TallyTest):
    """What is listed without being counted, and the last line."""

    def test_uncounted_sessions_are_listed_and_stay_out(self) -> None:
        self.sessions(MIXED, 5)
        self.session(MIXED, "s1", failed=(1,))
        self.session(MIXED, 6)
        self.session(UNIFIED, 1, arm="control")
        self.session(UNIFIED, "r1", arm="control")
        self.session("another-scenario", 1)
        for scenario, index, arm in (
            (MIXED, "s1", "treatment"),
            (MIXED, 6, "treatment"),
            (UNIFIED, 1, "control"),
            (UNIFIED, "r1", "control"),
            ("another-scenario", 1, "treatment"),
        ):
            self.assertTrue(self.line(scenario, index, arm).endswith(" uncounted"), self.line(scenario, index, arm))
        self.assertIn("valid=5 void=0 passed=5/5", self.row(MIXED))
        self.assertFalse(
            [
                line
                for line in self.report()
                if line.startswith((f"control {UNIFIED} valid=", "treatment another-scenario valid="))
            ]
        )

    def test_sessions_are_listed_in_order(self) -> None:
        for index in ("s1", "o1", "r2", 10, "r1", 2):
            self.session(DEFERRAL, index, verdict=False)
        self.write("outages.tsv", f"treatment.{DEFERRAL}.2\t{FIRST}\tAPI\toverloaded")
        found = [line.split()[2] for line in self.report() if f" {DEFERRAL} " in line and " run=" in line]
        self.assertEqual(found, ["2", "10", "r1", "r2", "o1", "s1"])

    def test_the_last_line_names_what_is_missing(self) -> None:
        names = ", ".join(f"{arm} {scenario}" for scenario, arm in ROWS)
        self.assertEqual(self.report()[-1], f"not complete: {names}")
        self.every_row()
        self.assertEqual(self.report()[-1], "every row is complete")


if __name__ == "__main__":
    unittest.main()
