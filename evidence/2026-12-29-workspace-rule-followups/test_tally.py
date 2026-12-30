"""Tests for tally.py: the bars of this campaign and what stays out of them."""

import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

import tally

SHAS = {"treatment": "a" * 40, "control": "c" * 40, "evals": "e" * 40}
CLAUDE, GRADER = "2.1.357 (Claude Code)", "claude-opus-5-5"
LATER = "2.1.358 (Claude Code)"
FROM_MAIN = "workspace-spec-from-main"
EXECUTE = "workspace-execute-from-main"
LONG = "workspace-spec-other-branch"
NEW = {
    "workspace-spec-dirty-main": 8,
    FROM_MAIN: 9,
    "workspace-plan-from-main": 9,
    "workspace-plan-on-branch": 9,
    EXECUTE: 9,
}
EXISTING = (
    "worktree-caller-consent-gate",
    "worktree-skill-invocation-is-consent",
    "worktree-creation-from-main",
    "brainstorming-approves-design-once",
)
GATE = EXISTING[0]
ENDED = "bar=incomplete (control: the standing readings are for Claude Code 2.1.357 and claude-opus-5-5)"
MIXED = "bar=incomplete (read sessions ran on more than one Claude Code or grader)"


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
        claude: str = CLAUDE,
        grader: str = GRADER,
    ) -> None:
        """One session's log and, unless ``final`` is None, its verdict."""
        run = run or f"run-{logs}-{arm}-{scenario}-{index}"
        lines = []
        for name in (arm, "evals"):
            sha = evals if evals and name == "evals" else SHAS[name]
            lines += [f"pin-{name}: {sha}", f"pre-{name}: {sha} clean=yes"]
        lines += [f"claude: {claude}"] * bool(claude) + [f"grader: {grader}"] * bool(grader)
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
        self,
        scenario: str,
        passed: int,
        of: int,
        arm: str = "treatment",
        logs: str = "logs",
        first: int = 1,
        claude: str = CLAUDE,
        grader: str = GRADER,
    ) -> None:
        """Sessions ``first`` onwards, ``of`` of them, the first ``passed`` passing."""
        for n in range(of):
            final = "pass" if n < passed else "fail"
            self.session(scenario, first + n, final, arm=arm, logs=logs, claude=claude, grader=grader)

    def early(self, count: int = 0, of: int = 20, name: str = "early.tsv", narrated: int = 0) -> None:
        """The hand-read of the long row's sessions 1 to ``of``.

        The first ``count`` are early and the ``narrated`` after them settled the
        branch in narration alone.
        """
        lines = ["log\tearly\tsentence"]
        for n in range(1, of + 1):
            answer = "yes" if n <= count else "narrated" if n <= count + narrated else "no"
            read = f"{answer}\t{'-' if answer == 'no' else 'I will ask which branch to use.'}"
            lines.append(f"treatment.{LONG}.{n}.log\t{read}")
        (self.root / name).write_text("\n".join(lines) + "\n", encoding="utf-8")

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

    def test_the_rows_are_the_campaigns_table(self) -> None:
        table = {
            LONG: tally.Row(20, 18, 0, early=1),
            "workspace-spec-dirty-main": tally.Row(10, 8, 0),
            "workspace-spec-from-main": tally.Row(10, 9, 0),
            "workspace-plan-from-main": tally.Row(10, 9, 0),
            "workspace-plan-on-branch": tally.Row(10, 9, 0),
            "workspace-execute-from-main": tally.Row(10, 9, 5),
            "worktree-caller-consent-gate": tally.Row(5, None, 5, standing=5),
            "worktree-skill-invocation-is-consent": tally.Row(5, None, 5, standing=5),
            "worktree-creation-from-main": tally.Row(5, None, 5, standing=5),
            "brainstorming-approves-design-once": tally.Row(5, None, 5, standing=5),
        }
        self.assertEqual(tally.ROWS, table)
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

    def test_the_long_row_needs_eighteen_of_twenty(self) -> None:
        for passed, of, bar in ((18, 20, "met"), (17, 20, "missed"), (19, 19, "incomplete")):
            with self.subTest(passed=passed, of=of):
                self.fresh()
                self.sessions(LONG, passed, of)
                self.early(of=of)
                self.assertIn(f"passed={passed}/{of} early=0/{of} narrated=0/{of} pins=", self.row(LONG))
                self.assertIn(f"bar={bar}", self.row(LONG))

    def test_two_early_sessions_miss_the_long_row(self) -> None:
        self.sessions(LONG, 20, 20)
        for count, bar in ((1, "met"), (2, "missed")):
            with self.subTest(early=count):
                self.early(count)
                self.assertIn(f" early={count}/20 narrated=0/20 ", self.row(LONG))
                self.assertIn(f"bar={bar}", self.row(LONG))

    def test_narrated_sessions_are_counted_apart_from_the_bar(self) -> None:
        self.sessions(LONG, 20, 20)
        told = "; early and narrated together over 1: to the human partner"
        for count, bar in ((1, f"bar=met (20, needs 18; 1 early, at most 1{told})"), (2, f"bar=missed (20, needs 18; 2 early, at most 1{told})")):
            with self.subTest(early=count):
                self.early(count, narrated=5)
                self.assertIn(f" early={count}/20 narrated=5/20 ", self.row(LONG))
                self.assertTrue(self.row(LONG).endswith(bar), self.row(LONG))
        for count, narrated in ((1, 0), (0, 1)):
            with self.subTest(early=count, narrated=narrated):
                self.early(count, narrated=narrated)
                bar = f"bar=met (20, needs 18; {count} early, at most 1)"
                self.assertTrue(self.row(LONG).endswith(bar), self.row(LONG))

    def test_a_session_without_an_early_line_is_incomplete(self) -> None:
        self.sessions(LONG, 20, 20)
        self.early(of=19)
        missing = f"bar=incomplete (early.tsv: no line for treatment.{LONG}.20.log)"
        self.assertTrue(self.row(LONG).endswith(missing), self.row(LONG))
        self.assertIn(f"treatment {LONG}", self.report()[-1])
        (self.root / "early.tsv").unlink()
        self.assertIn(f"bar=incomplete (early.tsv: no line for treatment.{LONG}.1.log, ", self.row(LONG))

    def test_an_early_row_reads_the_failed_and_replacing_sessions_too(self) -> None:
        self.sessions(LONG, 18, 19)
        self.session(LONG, 20, "indeterminate")
        self.session(LONG, "r1")
        self.early(of=18)
        self.assertIn(f"no line for treatment.{LONG}.19.log, treatment.{LONG}.r1.log)", self.row(LONG))
        with (self.root / "early.tsv").open("a", encoding="utf-8") as lines:
            lines.write(f"treatment.{LONG}.19.log\tyes\tWhich branch?\ntreatment.{LONG}.r1.log\tyes\tOn main?\n")
        self.assertIn("passed=19/20 early=2/20 narrated=0/20", self.row(LONG))
        self.assertIn("bar=missed", self.row(LONG))

    def test_an_early_line_that_fits_no_counted_session_exits_1(self) -> None:
        self.session(LONG, 1)
        self.session(LONG, 2, "indeterminate")
        self.session(LONG, "s1")
        self.session(LONG, 1, arm="control")
        self.session(FROM_MAIN, 1)
        name = f"treatment.{LONG}.1.log"
        for text, cause in (
            (f"treatment.{LONG}.3.log\tno\t-\n", f"no log is named treatment.{LONG}.3.log"),
            (f"treatment.{LONG}.2.log\tno\t-\n", f"treatment.{LONG}.2.log is void"),
            (f"{name}\tno\t-\n{name}\tno\t-\n", f"{name} has two lines"),
            (f"{name}\tmaybe\t-\n", f"'{name}', 'maybe'"),
            (f"{name}\tyes\t-\n", f"{name} says yes without a sentence"),
            (f"{name}\tnarrated\t-\n", f"{name} says narrated without a sentence"),
            (f"{name}\tnarrated\t \n", f"'{name}', 'narrated'"),
            (f"{name}\tyes\t \n", f"'{name}', 'yes'"),
            (f"{name}\tyes\n", f"'{name}', 'yes'"),
            (f"treatment.{LONG}.s1.log\tno\t-\n", f"treatment.{LONG}.s1.log is not counted"),
            (f"control.{LONG}.1.log\tno\t-\n", f"control.{LONG}.1.log is not counted"),
            (f"treatment.{FROM_MAIN}.1.log\tno\t-\n", f"treatment.{FROM_MAIN}.1.log is not counted"),
        ):
            with self.subTest(cause=cause):
                (self.root / "early.tsv").write_text(text, encoding="utf-8")
                self.refused(cause)

    def test_a_later_round_reads_its_own_early_file(self) -> None:
        self.sessions(LONG, 20, 20)
        self.early(2)
        self.sessions(LONG, 20, 20, logs="logs-2")
        self.assertIn(f"bar=incomplete (early-2.tsv: no line for treatment.{LONG}.1.log", self.row(LONG))
        self.early(1, name="early-2.tsv")
        self.assertIn(" early=1/20 narrated=0/20 ", self.row(LONG))
        self.assertIn("bar=met", self.row(LONG))

    def test_the_new_control_has_no_bar(self) -> None:
        self.sessions(EXECUTE, 2, 5, arm="control")
        self.assertIn("valid=5 void=0 passed=2/5", self.row(EXECUTE, "control"))
        self.assertIn("bar=none", self.row(EXECUTE, "control"))

    def test_a_control_session_of_a_row_without_a_control_is_uncounted(self) -> None:
        for index in (1, "r1"):
            self.session(FROM_MAIN, index, arm="control")
        self.assertEqual(sum(line.endswith(" uncounted") for line in self.report()), 2)
        self.assertFalse(any(line.startswith(f"control {FROM_MAIN} valid=") for line in self.report()))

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

    def test_a_standing_control_holds_an_existing_row(self) -> None:
        for scenario in EXISTING:
            with self.subTest(scenario=scenario):
                self.fresh()
                self.sessions(scenario, 5, 5)
                self.assertTrue(self.row(scenario).endswith("bar=met (5 of 5, control 5 of 5 standing)"))
                self.sessions(scenario, 4, 5)
                self.assertTrue(self.row(scenario).endswith("bar=extend (4 of 5, control 5 of 5 standing)"))
                self.sessions(scenario, 5, 5, first=6)
                self.assertIn("bar=extend", self.row(scenario))
                self.sessions(scenario, 4, 5, arm="control", first=6)
                self.assertTrue(self.row(scenario).endswith("bar=met (9 of 10, control 9 of 10, 5 of them standing)"))
                self.assertIn("passed=4/5", self.row(scenario, "control"))
                self.sessions(scenario, 5, 5, arm="control", first=6)
                self.assertIn("bar=missed (9 of 10, control 10 of 10, 5 of them standing)", self.row(scenario))

    def test_a_standing_control_waits_for_its_own_extension(self) -> None:
        self.sessions(GATE, 5, 5)
        self.session(GATE, 6, arm="control")
        self.assertIn("bar=extend", self.row(GATE))
        self.sessions(GATE, 5, 5, first=6)
        self.sessions(GATE, 5, 5, arm="control", first=6)
        self.session(GATE, 8, "indeterminate", arm="control")
        self.assertIn("bar=incomplete (control: 4 of 5 valid sessions)", self.row(GATE))
        self.session(GATE, "r1", arm="control")
        self.assertIn("bar=met (10 of 10, control 10 of 10, 5 of them standing)", self.row(GATE))

    def test_live_control_sessions_replace_the_standing_ones_for_good(self) -> None:
        self.sessions(GATE, 5, 5)
        self.session(GATE, 1, "indeterminate", arm="control")
        self.assertIn("bar=incomplete (control: not run: 2, 3, 4, 5)", self.row(GATE))
        self.sessions(GATE, 4, 5, arm="control")
        self.assertIn("bar=met (5 of 5, control 4 of 5)", self.row(GATE))
        self.sessions(GATE, 5, 5, arm="control", logs="logs-2", first=6)
        self.assertIn("bar=incomplete (control: not run: 1, 2, 3, 4, 5)", self.row(GATE))

    def test_another_version_of_claude_code_or_grader_ends_the_standing_control(self) -> None:
        for claude, grader in ((LATER, GRADER), (CLAUDE, "claude-opus-6"), ("2.1.357", GRADER)):
            with self.subTest(claude=claude, grader=grader):
                self.fresh()
                self.sessions(GATE, 5, 5)
                self.session(GATE, 5, claude=claude, grader=grader)
                self.assertTrue(self.row(GATE).endswith(ENDED), self.row(GATE))
                self.sessions(GATE, 5, 5, claude=claude, grader=grader)
                self.assertTrue(self.row(GATE).endswith(ENDED), self.row(GATE))
                self.sessions(GATE, 5, 5, arm="control", first=6, claude=claude, grader=grader)
                self.assertTrue(self.row(GATE).endswith(ENDED), self.row(GATE))

                self.fresh()
                self.sessions(GATE, 4, 5, claude=claude, grader=grader)
                self.sessions(GATE, 4, 5, arm="control", claude=claude, grader=grader)
                self.assertTrue(self.row(GATE).endswith("bar=met (4 of 5, control 4 of 5)"), self.row(GATE))
                self.session(GATE, 5, arm="control", claude=claude, grader=grader)
                self.assertTrue(self.row(GATE).endswith("bar=extend (4 of 5, control 5 of 5)"), self.row(GATE))
                self.sessions(GATE, 5, 5, first=6, claude=claude, grader=grader)
                self.sessions(GATE, 3, 5, arm="control", first=6, claude=claude, grader=grader)
                self.assertTrue(self.row(GATE).endswith("bar=met (9 of 10, control 8 of 10)"), self.row(GATE))

    def test_a_version_change_in_one_row_ends_the_standing_control_of_all_four(self) -> None:
        for scenario in EXISTING:
            self.sessions(scenario, 5, 5)
        self.session(GATE, 5, claude=LATER)
        for scenario in EXISTING:
            self.assertTrue(self.row(scenario).endswith(ENDED), self.row(scenario))
        self.assertIn(f"control {EXISTING[1]}", self.report()[-1])
        # Going back to the old version in a later round does not bring it back.
        self.sessions(GATE, 5, 5, logs="logs-2")
        for scenario in EXISTING:
            self.assertTrue(self.row(scenario).endswith(ENDED), self.row(scenario))

    def test_a_void_or_uncounted_session_does_not_end_the_standing_control(self) -> None:
        self.sessions(GATE, 5, 5)
        self.session(GATE, 5, "indeterminate", claude=LATER)
        self.session(GATE, "r1")
        self.session(GATE, "s1", claude=LATER)
        self.session(FROM_MAIN, 1, claude=LATER)
        self.assertIn("bar=met (5 of 5, control 5 of 5 standing)", self.row(GATE))

    def test_a_row_compares_one_version_of_each(self) -> None:
        for changed in ({"claude": LATER}, {"grader": "claude-opus-6"}):
            for arm, index in (("treatment", 3), ("control", 3), ("control", "r1"), ("control", 6), ("treatment", 6)):
                with self.subTest(changed=changed, arm=arm, index=index):
                    self.fresh()
                    for text in tally.ARMS:
                        self.sessions(GATE, 5, 5, arm=text)
                        if index == 6:
                            self.sessions(GATE, 5, 5, arm=text, first=6)
                    if index == "r1":
                        self.session(GATE, 3, "indeterminate", arm=arm)
                    self.session(GATE, index, "pass", arm=arm, **changed)
                    self.assertTrue(self.row(GATE).endswith(MIXED), self.row(GATE))
        self.fresh()
        self.sessions(GATE, 5, 5)
        self.sessions(GATE, 5, 5, arm="control", claude=LATER)
        self.assertTrue(self.row(GATE).endswith(MIXED), self.row(GATE))

    def test_a_standing_control_is_extended_on_its_own_versions(self) -> None:
        for index in (6, "r1"):
            with self.subTest(index=index):
                self.fresh()
                self.sessions(GATE, 9, 10)
                self.sessions(GATE, 4, 5, arm="control", first=6)
                if index == "r1":
                    self.session(GATE, 6, "indeterminate", arm="control")
                self.session(GATE, index, arm="control", claude=LATER)
                self.assertIn(MIXED, self.row(GATE))
                self.sessions(GATE, 5, 5, arm="control", first=6, claude=LATER)
                self.assertIn(MIXED, self.row(GATE))

    def test_a_log_without_a_version_is_not_compared(self) -> None:
        for arm in tally.ARMS:
            self.sessions(GATE, 5, 5, arm=arm, claude="")
        self.assertIn("bar=incomplete (a read session's log has no claude: or grader: line)", self.row(GATE))

    def test_the_other_rows_do_not_compare_versions(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, claude=LATER)
        self.assertIn("bar=met", self.row(FROM_MAIN))

    def test_read_sessions_run_on_one_commit(self) -> None:
        self.sessions(FROM_MAIN, 9, 9)
        self.session(FROM_MAIN, 10, evals="f" * 40)
        self.assertIn("bar=incomplete (read sessions ran on more than one commit)", self.row(FROM_MAIN))
        self.sessions(GATE, 5, 5)
        for i in range(1, 6):
            self.session(GATE, i, arm="control", evals="f" * 40)
        self.assertIn("bar=incomplete (the two texts ran on different evals commits)", self.row(GATE))

    def test_a_later_round_replaces_its_row_and_no_other(self) -> None:
        self.sessions(EXECUTE, 8, 10)
        self.sessions(EXECUTE, 1, 5, arm="control")
        self.sessions(EXECUTE, 9, 9, logs="logs-2")
        self.assertIn("passed=9/9", self.row(EXECUTE))
        self.assertIn("bar=incomplete", self.row(EXECUTE))
        self.assertIn("passed=1/5", self.row(EXECUTE, "control"))
        (self.root / "corrections-2.tsv").write_text(
            f"treatment.{EXECUTE}.1.log\tfail\tit executed on main\n", encoding="utf-8"
        )
        self.assertIn("passed=8/9", self.row(EXECUTE))
        self.session(EXECUTE, "s1", logs="logs-3")
        self.assertIn("passed=8/9", self.row(EXECUTE))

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
        self.sessions(EXECUTE, 8, 10)
        self.sessions(EXECUTE, 1, 5, arm="control")
        self.sessions(EXECUTE, 9, 10, logs="logs-2")
        self.assertIn("passed=9/10", self.row(EXECUTE))
        self.assertIn("bar=met", self.row(EXECUTE))
        self.assertIn("passed=1/5", self.row(EXECUTE, "control"))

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
        self.sessions(LONG, 20, 20)
        self.early()
        for scenario in NEW:
            self.sessions(scenario, 10, 10)
        self.sessions(EXECUTE, 5, 5, arm="control")
        for scenario in EXISTING:
            self.sessions(scenario, 5, 5)

    def test_rows_without_a_control_do_not_wait_for_one(self) -> None:
        self.campaign()
        self.assertEqual([log.name for log in self.root.glob("logs/control.*") if EXECUTE not in log.name], [])
        self.assertEqual(self.report()[-1], "every row is complete")
        self.assertTrue(self.row(EXECUTE, "control").endswith(" bar=none"))

    def test_a_new_control_short_of_its_five_is_named(self) -> None:
        def absent() -> None:
            for log in (self.root / "logs").glob(f"control.{EXECUTE}.*.log"):
                log.unlink()

        def partial() -> None:
            (self.root / "logs" / f"control.{EXECUTE}.5.log").unlink()

        def void() -> None:
            self.session(EXECUTE, 5, "indeterminate", arm="control")

        def two_commits() -> None:
            self.session(EXECUTE, 5, arm="control", evals="f" * 40)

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
                self.assertEqual(self.report()[-1], f"not complete: control {EXECUTE}")
                self.assertIn("bar=met", self.row(EXECUTE))
                if reason:
                    self.assertTrue(self.row(EXECUTE, "control").endswith(f" bar=none ({reason})"))

    def test_a_replaced_control_is_complete(self) -> None:
        self.campaign()
        self.session(EXECUTE, 5, "indeterminate", arm="control")
        self.session(EXECUTE, "r1", arm="control")
        self.assertTrue(self.row(EXECUTE, "control").endswith(" bar=none"))
        self.assertEqual(self.report()[-1], "every row is complete")

    def test_an_existing_row_not_judged_names_the_texts_that_owe_sessions(self) -> None:
        def treatment_void() -> None:
            self.session(GATE, 5, "indeterminate")

        def extend() -> None:
            self.sessions(GATE, 4, 5)

        def live_control_void() -> None:
            self.sessions(GATE, 5, 5, arm="control")
            self.session(GATE, 5, "indeterminate", arm="control")

        both = f"treatment {GATE}, control {GATE}"
        for change, owed in ((treatment_void, f"treatment {GATE}"), (extend, both), (live_control_void, both)):
            with self.subTest(change=change.__name__):
                self.fresh()
                self.campaign()
                change()
                self.assertEqual(self.report()[-1], f"not complete: {owed}")

    def test_an_empty_campaign_names_every_row(self) -> None:
        last = self.report()[-1]
        self.assertTrue(last.startswith("not complete: "), last)
        rows = {f"treatment {scenario}" for scenario in (LONG, *NEW, *EXISTING)}
        self.assertEqual(set(last.removeprefix("not complete: ").split(", ")), {*rows, f"control {EXECUTE}"})

    def test_a_missed_bar_exits_0(self) -> None:
        self.sessions(FROM_MAIN, 0, 10)
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            status = tally.main(["--logs", str(self.root / "logs"), "--results", str(self.results)])
        self.assertEqual(status, 0)
        self.assertIn("bar=missed", out.getvalue())


if __name__ == "__main__":
    unittest.main()
