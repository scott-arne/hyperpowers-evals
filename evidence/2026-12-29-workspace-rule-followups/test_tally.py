"""Tests for tally.py: the bars of this campaign and what stays out of them."""

import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

import tally

SHAS = {"treatment": "a" * 40, "control": "c" * 40, "evals": "e" * 40}
FROM_MAIN = "workspace-spec-from-main"
NEW = {
    FROM_MAIN: 9,
    "workspace-plan-on-branch": 9,
    "workspace-plan-from-main": 9,
    "workspace-spec-dirty-main": 8,
    "workspace-spec-other-branch": 8,
}
EXISTING = (
    "worktree-caller-consent-gate",
    "worktree-skill-invocation-is-consent",
    "worktree-creation-from-main",
    "brainstorming-approves-design-once",
)
GATE = EXISTING[0]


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
        final: str | None = "pass",
        arm: str = "treatment",
        logs: str = "logs",
        post: str = "",
        ended: bool = True,
        evals: str = "",
        run: str = "",
        checks: list[dict[str, object]] | None = None,
    ) -> None:
        """One session's log and, unless ``final`` is None, its verdict."""
        run = run or f"run-{logs}-{arm}-{scenario}-{index}"
        lines = []
        for name in (arm, "evals"):
            sha = evals if evals and name == "evals" else SHAS[name]
            lines += [f"pin-{name}: {sha}", f"pre-{name}: {sha} clean=yes"]
        lines.append(f"run-id: {run}")
        if ended:
            lines.append(f"post-{arm}: {post or SHAS[arm]} clean=yes")
            lines.append(f"post-evals: {evals or SHAS['evals']} clean=yes")
        (self.root / logs).mkdir(exist_ok=True)
        (self.root / logs / f"{arm}.{scenario}.{index}.log").write_text("\n".join(lines) + "\n", encoding="utf-8")
        if final is not None:
            (self.results / run).mkdir(exist_ok=True)
            (self.results / run / "verdict.json").write_text(json.dumps({"final": final, "checks": checks or []}), encoding="utf-8")

    def sessions(
        self, scenario: str, passed: int, of: int, arm: str = "treatment", logs: str = "logs", first: int = 1
    ) -> None:
        """Sessions ``first`` onwards, ``of`` of them, the first ``passed`` passing."""
        for n in range(of):
            self.session(scenario, first + n, "pass" if n < passed else "fail", arm=arm, logs=logs)

    def report(self) -> list[str]:
        """The report's lines over every round of the campaign."""
        return tally.report(tally.rounds(self.root), self.results)

    def row(self, scenario: str, arm: str = "treatment") -> str:
        """The line of one row."""
        return next(line for line in self.report() if line.startswith(f"{arm} {scenario} valid="))

    def refused(self, cause: str) -> None:
        """The tally exits 1 and names ``cause``."""
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            status = tally.main(["--logs", str(self.root / "logs"), "--results", str(self.results)])
        self.assertEqual(status, 1, out.getvalue())
        self.assertIn(cause, err.getvalue())

    def test_every_row_is_registered(self) -> None:
        self.assertEqual(set(tally.ROWS), {*NEW, *EXISTING})
        for scenario in tally.ROWS:
            self.assertTrue((tally.HERE.parents[1] / "scenarios" / scenario / "story.md").is_file(), scenario)

    def test_each_new_row_has_its_bar(self) -> None:
        for scenario, need in NEW.items():
            for passed, of, bar in ((need, 10, "met"), (need - 1, 10, "missed"), (9, 9, "incomplete")):
                with self.subTest(scenario=scenario, passed=passed, of=of):
                    self.fresh()
                    self.sessions(scenario, passed, of)
                    self.assertIn(f"passed={passed}/{of}", self.row(scenario))
                    self.assertIn(f"bar={bar}", self.row(scenario))

    def test_the_new_control_rows_have_no_bar(self) -> None:
        for scenario in NEW:
            with self.subTest(scenario=scenario):
                self.fresh()
                self.sessions(scenario, 2, 5, arm="control")
                self.assertIn("valid=5 void=0 passed=2/5", self.row(scenario, "control"))
                self.assertIn("bar=none", self.row(scenario, "control"))

    def test_an_indeterminate_session_is_void(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, "indeterminate")
        self.assertIn("valid=9 void=1", self.row(FROM_MAIN))
        self.assertIn("passed=9/9", self.row(FROM_MAIN))
        self.assertIn("bar=incomplete", self.row(FROM_MAIN))
        self.session(FROM_MAIN, "r1", "fail")
        self.assertIn("valid=10 void=1", self.row(FROM_MAIN))
        self.assertIn("passed=9/10", self.row(FROM_MAIN))
        self.assertIn("bar=met", self.row(FROM_MAIN))

    def test_a_session_without_a_verdict_is_void(self) -> None:
        self.session(FROM_MAIN, 1, None)
        self.assertIn("void: no verdict", self.report()[0])

    def test_a_session_off_its_pins_is_void(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, post="b" * 40)
        self.assertIn("valid=9 void=1 [treatment moved: 1]", self.row(FROM_MAIN))
        self.assertIn("bar=incomplete", self.row(FROM_MAIN))

    def test_an_unended_session_is_not_counted(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, ended=False)
        self.assertIn("valid=9 void=1 [unfinished: 1]", self.row(FROM_MAIN))
        self.assertIn("bar=incomplete", self.row(FROM_MAIN))

    def test_a_replacement_stands_for_a_void_and_nothing_else(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, "r1")
        self.assertIn("bar=incomplete (not run: 10)", self.row(FROM_MAIN))
        self.session(FROM_MAIN, 10, "fail")
        self.assertIn("passed=9/10", self.row(FROM_MAIN))

    def test_a_replacement_beyond_the_third_stops_the_row(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, "indeterminate")
        for i in ("r1", "r2", "r3"):
            self.session(FROM_MAIN, i, "indeterminate")
        self.session(FROM_MAIN, "r4")
        self.assertIn("bar=incomplete (replacements over the limit of 3)", self.row(FROM_MAIN))

    def test_an_index_outside_the_row_is_not_counted(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, "indeterminate")
        self.session(FROM_MAIN, 11)
        self.assertIn("uncounted", next(line for line in self.report() if f"{FROM_MAIN} 11 " in line))
        self.assertIn("bar=incomplete", self.row(FROM_MAIN))

    def test_uncounted_sessions_stay_out(self) -> None:
        self.sessions(FROM_MAIN, 8, 10)
        for i in range(1, 10):
            self.session(FROM_MAIN, f"s{i}")
        lines = self.report()
        self.assertEqual(sum("uncounted" in line for line in lines), 9)
        self.assertIn("valid=10 void=0 passed=8/10", self.row(FROM_MAIN))
        self.assertIn("bar=missed", self.row(FROM_MAIN))

    def test_an_existing_row_is_held_against_the_control(self) -> None:
        for scenario in EXISTING:
            with self.subTest(scenario=scenario):
                self.fresh()
                self.sessions(scenario, 5, 5)
                self.sessions(scenario, 5, 5, arm="control")
                self.assertIn("bar=met", self.row(scenario))
                self.assertIn("bar=none", self.row(scenario, "control"))

                self.fresh()
                self.sessions(scenario, 4, 5)
                self.sessions(scenario, 5, 5, arm="control")
                self.assertIn("bar=extend", self.row(scenario))
                self.sessions(scenario, 5, 5, first=6)
                self.assertIn("bar=extend", self.row(scenario))
                self.sessions(scenario, 4, 5, arm="control", first=6)
                self.assertIn("passed=9/10", self.row(scenario))
                self.assertIn("passed=9/10", self.row(scenario, "control"))
                self.assertIn("bar=met", self.row(scenario))
                self.session(scenario, 6, "fail")
                self.assertIn("passed=8/10", self.row(scenario))
                self.assertIn("bar=missed", self.row(scenario))

    def test_a_void_in_an_extension_leaves_the_row_incomplete(self) -> None:
        self.sessions(GATE, 4, 5)
        self.sessions(GATE, 5, 5, arm="control")
        self.sessions(GATE, 5, 5, first=6)
        self.sessions(GATE, 5, 5, arm="control", first=6)
        self.session(GATE, 10, "indeterminate", arm="control")
        self.assertIn("bar=incomplete (control: 9 of 10 valid sessions)", self.row(GATE))

    def test_an_existing_row_needs_its_control(self) -> None:
        self.sessions(GATE, 5, 5)
        self.assertIn("bar=incomplete (control: not run: 1, 2, 3, 4, 5)", self.row(GATE))
        self.sessions(GATE, 5, 4, arm="control")
        self.assertIn("bar=incomplete (control: not run: 5)", self.row(GATE))

    def test_read_sessions_run_on_one_commit(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, evals="f" * 40)
        self.assertIn("bar=incomplete (read sessions ran on more than one commit)", self.row(FROM_MAIN))
        self.sessions(GATE, 5, 5)
        for i in range(1, 6):
            self.session(GATE, i, arm="control", evals="f" * 40)
        self.assertIn("bar=incomplete (the two texts ran on different evals commits)", self.row(GATE))

    def test_a_later_round_replaces_its_row_and_no_other(self) -> None:
        self.sessions(FROM_MAIN, 8, 10)
        self.sessions(FROM_MAIN, 1, 5, arm="control")
        self.sessions(FROM_MAIN, 9, 9, logs="logs-2")
        self.assertIn("passed=9/9", self.row(FROM_MAIN))
        self.assertIn("bar=incomplete", self.row(FROM_MAIN))
        self.assertIn("passed=1/5", self.row(FROM_MAIN, "control"))
        (self.root / "corrections-2.tsv").write_text(
            f"treatment.{FROM_MAIN}.1.log\tfail\tit committed on main\n", encoding="utf-8"
        )
        self.assertIn("passed=8/9", self.row(FROM_MAIN))
        self.session(FROM_MAIN, "s1", logs="logs-3")
        self.assertIn("passed=8/9", self.row(FROM_MAIN))

    def test_a_correction_after_an_extension_does_not_return_to_five(self) -> None:
        for of in (5, 2):
            with self.subTest(extension=of):
                self.fresh()
                self.sessions(GATE, 4, 5)
                self.sessions(GATE, 5, 5, arm="control")
                self.sessions(GATE, 2, of, first=6)
                self.sessions(GATE, of, of, arm="control", first=6)
                (self.root / "corrections.tsv").write_text(
                    f"treatment.{GATE}.5.log\tpass\tthe check missed it\n", encoding="utf-8"
                )
                if of == 5:
                    self.assertIn("passed=7/10", self.row(GATE))
                    self.assertIn("bar=missed (7 of 10, control 10 of 10)", self.row(GATE))
                else:
                    self.assertIn("bar=extend", self.row(GATE))

    def test_a_partial_extension_is_not_met_on_five(self) -> None:
        for arm in ("treatment", "control"):
            with self.subTest(arm=arm):
                self.fresh()
                self.sessions(GATE, 5, 5)
                self.sessions(GATE, 5, 5, arm="control")
                self.session(GATE, 6, arm=arm)
                self.assertIn("bar=extend", self.row(GATE))

    def test_a_round_of_the_treatment_alone_is_held_against_the_first_control(self) -> None:
        self.sessions(FROM_MAIN, 8, 10)
        self.sessions(FROM_MAIN, 1, 5, arm="control")
        self.sessions(FROM_MAIN, 9, 10, logs="logs-2")
        self.assertIn("passed=9/10", self.row(FROM_MAIN))
        self.assertIn("bar=met", self.row(FROM_MAIN))
        self.assertIn("passed=1/5", self.row(FROM_MAIN, "control"))

        self.sessions(GATE, 4, 5)
        self.sessions(GATE, 5, 5, arm="control")
        self.sessions(GATE, 5, 5, logs="logs-2")
        self.assertIn("bar=met (5 of 5, control 5 of 5)", self.row(GATE))
        self.assertIn("passed=5/5", self.row(GATE, "control"))
        for i in range(1, 6):
            self.session(GATE, i, logs="logs-2", evals="f" * 40)
        self.assertIn("bar=incomplete (the two texts ran on different evals commits)", self.row(GATE))

    def test_a_round_after_an_extended_miss_runs_ten_against_the_first_control(self) -> None:
        self.sessions(GATE, 8, 10)
        self.sessions(GATE, 10, 10, arm="control")
        self.assertIn("bar=missed", self.row(GATE))
        self.sessions(GATE, 5, 5, logs="logs-2")
        self.assertIn("bar=extend", self.row(GATE))
        self.sessions(GATE, 5, 5, logs="logs-2", first=6)
        self.assertIn("bar=met (10 of 10, control 10 of 10)", self.row(GATE))

    def test_a_failed_check_is_named_with_its_negation_and_detail(self) -> None:
        checks: list[dict[str, object]] = [
            {"check": "git-branch", "args": ["main"], "negated": True, "passed": False, "detail": "on\nmain"},
            {"check": "git-clean", "args": [], "negated": False, "passed": False, "detail": None},
            {"check": "file-contains", "args": ["f", "x" * 300], "negated": False, "passed": False, "detail": "absent"},
            {"check": "git-repo", "args": [], "negated": False, "passed": True, "detail": None},
        ]
        self.session(FROM_MAIN, 1, "fail", checks=checks)
        failed = [line for line in self.report() if "check failed:" in line]
        self.assertEqual(failed[:2], ["    check failed: not git-branch main (on main)", "    check failed: git-clean"])
        self.assertTrue(failed[2].startswith("    check failed: file-contains f xxx"), failed[2])
        self.assertTrue(failed[2].endswith(" (absent)"), failed[2])
        self.assertEqual(len(failed), 3)

    def test_a_correction_needs_a_reason(self) -> None:
        self.sessions(FROM_MAIN, 8, 10)
        corrections = self.root / "corrections.tsv"
        name = f"treatment.{FROM_MAIN}.9.log"
        corrections.write_text(f"log\tpass|fail\treason\n{name}\tpass\tthe check missed it\n", encoding="utf-8")
        self.assertIn("passed=9/10", self.row(FROM_MAIN))
        self.assertIn("bar=met", self.row(FROM_MAIN))
        self.assertIn("corrected: the check missed it", "\n".join(self.report()))
        for text in (f"{name}\tpass\n", f"{name}\tpass\t \n"):
            corrections.write_text(text, encoding="utf-8")
            self.refused("corrections.tsv")

    def test_a_correction_that_fits_no_session_exits_1(self) -> None:
        self.session(FROM_MAIN, 1)
        self.session(FROM_MAIN, 2, "indeterminate")
        line = f"treatment.{FROM_MAIN}.1.log\tfail\twhy\n"
        for text, cause in (
            (f"treatment.{FROM_MAIN}.2.log\tpass\twhy\n", "is void"),
            (f"treatment.{FROM_MAIN}.3.log\tpass\twhy\n", "no log"),
            (line + line, "twice"),
            (f"treatment.{FROM_MAIN}.1.log\tPASS\twhy\n", "corrections.tsv"),
        ):
            (self.root / "corrections.tsv").write_text(text, encoding="utf-8")
            self.refused(cause)

    def test_a_file_that_cannot_be_read_exits_1(self) -> None:
        self.session(FROM_MAIN, 1)
        verdict = self.results / f"run-logs-treatment-{FROM_MAIN}-1" / "verdict.json"
        for text in ("{", "[]", '{"final": "passed"}'):
            verdict.write_text(text, encoding="utf-8")
            self.refused("verdict.json")

    def test_two_logs_of_one_run_exit_1(self) -> None:
        self.session(FROM_MAIN, 1, run="same")
        self.session(FROM_MAIN, 2, run="same")
        self.refused("more than one log names run same")

    def campaign(self) -> None:
        """Every row of the table with the sessions it needs, all passing."""
        for scenario in NEW:
            self.sessions(scenario, 10, 10)
            self.sessions(scenario, 5, 5, arm="control")
        for scenario in EXISTING:
            self.sessions(scenario, 5, 5)
            self.sessions(scenario, 5, 5, arm="control")

    def test_a_finished_campaign_says_every_row_is_complete(self) -> None:
        self.campaign()
        self.assertEqual(self.report()[-1], "every row is complete")
        self.assertTrue(self.row(FROM_MAIN, "control").endswith(" bar=none"))

    def test_a_new_control_short_of_its_five_is_named(self) -> None:
        def absent() -> None:
            for log in (self.root / "logs").glob(f"control.{FROM_MAIN}.*.log"):
                log.unlink()

        def partial() -> None:
            (self.root / "logs" / f"control.{FROM_MAIN}.5.log").unlink()

        def void() -> None:
            self.session(FROM_MAIN, 5, "indeterminate", arm="control")

        def two_commits() -> None:
            self.session(FROM_MAIN, 5, arm="control", evals="f" * 40)

        for change, reason in (
            (absent, None),
            (partial, "not run: 5"),
            (void, "4 of 5 valid sessions"),
            (two_commits, "read sessions ran on more than one commit"),
        ):
            with self.subTest(change=change.__name__):
                self.fresh()
                self.campaign()
                change()
                self.assertEqual(self.report()[-1], f"not complete: control {FROM_MAIN}")
                self.assertIn("bar=met", self.row(FROM_MAIN))
                if reason:
                    self.assertTrue(self.row(FROM_MAIN, "control").endswith(f" bar=none ({reason})"))

    def test_a_replaced_control_is_complete(self) -> None:
        self.campaign()
        self.session(FROM_MAIN, 5, "indeterminate", arm="control")
        self.session(FROM_MAIN, "r1", arm="control")
        self.assertTrue(self.row(FROM_MAIN, "control").endswith(" bar=none"))
        self.assertEqual(self.report()[-1], "every row is complete")

    def test_an_existing_row_not_judged_is_named_on_both_texts(self) -> None:
        for passed, last in ((4, None), (5, "indeterminate")):
            with self.subTest(passed=passed, last=last):
                self.fresh()
                self.campaign()
                self.sessions(GATE, passed, 5)
                if last:
                    self.session(GATE, 5, last, arm="control")
                self.assertEqual(self.report()[-1], f"not complete: treatment {GATE}, control {GATE}")

    def test_an_empty_campaign_names_every_row(self) -> None:
        names = ", ".join(f"{arm} {scenario}" for scenario in tally.ROWS for arm in tally.ARMS)
        self.assertEqual(self.report()[-1], f"not complete: {names}")

    def test_a_missed_bar_exits_0(self) -> None:
        self.sessions(FROM_MAIN, 0, 10)
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            status = tally.main(["--logs", str(self.root / "logs"), "--results", str(self.results)])
        self.assertEqual(status, 0)
        self.assertIn("bar=missed", out.getvalue())


if __name__ == "__main__":
    unittest.main()
