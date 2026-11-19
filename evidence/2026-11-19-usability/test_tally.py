"""Tests for tally.py: readings, replacements, the void cap, scaling and the bars.

Run: ``python3 -m unittest test_tally`` from this directory. Each case builds
a throwaway campaign directory and results tree and runs tally.py as a
subprocess with the two directory overrides, so nothing under the real
``results/`` or ``logs/`` is read.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from typing import ClassVar

TALLY = Path(__file__).resolve().parent / "tally.py"


class Campaign:
    """A throwaway campaign: logs, results, manifest, bars, replacements."""

    def __init__(self, root: Path) -> None:
        self.e = root / "e"
        self.results = root / "results"
        (self.e / "logs").mkdir(parents=True)
        self.results.mkdir()
        self.rows: list[str] = ["harness\tabc"]
        self.n = 0

    def run(self, arm: str, scen: str, proc: str, final: str | None = "pass", criteria: list[str] | None = None,
            kind: str = "done", manifest: bool = True) -> None:
        """Write one run's log and record.

        :param kind: ``done``, ``setup-void``, ``grader-void`` or ``no-log``.
        """
        self.n += 1
        rid = f"run-{self.n}"
        if manifest:
            self.rows.append(f"{arm}\t{scen}\t1\t{proc}\tdefault")
        if kind == "no-log":
            return
        (self.e / "logs" / f"{arm}-{scen}-{proc}.log").write_text(f"run-dir x\nrun-id: {rid}\nDONE {rid}\n")
        d = self.results / rid
        d.mkdir()
        # The shapes quorum writes: the Gauntlet's record nests its status and
        # run_id; a setup void has none; a grader void has a null run_id.
        verdict: dict[str, object] = {"schema": 1, "gauntlet": {"status": "pass", "run_id": rid}, "final": final}
        if kind == "setup-void":
            verdict = {"schema": 1, "gauntlet": None, "error": {"stage": "setup"}}
        if kind == "grader-void":
            verdict = {"schema": 1, "gauntlet": {"status": "investigate", "run_id": None}, "final": "indeterminate"}
        (d / "verdict.json").write_text(json.dumps(verdict))
        if kind == "done":
            r = d / "gauntlet-agent" / "results" / "g1"
            r.mkdir(parents=True)
            entries = [{"verdict": v} for v in (criteria or ["pass", "pass", "pass"])]
            (r / "result.json").write_text(json.dumps({"criteria": entries}))

    def many(self, arm: str, scen: str, passes: int, n: int = 10, start: int = 1, **kw: object) -> None:
        for i in range(start, start + n):
            self.run(arm, scen, f"p{i}", final="pass" if i - start < passes else "fail", **kw)  # type: ignore[arg-type]

    def tally(self, bars: list[str], replacements: list[str] | None = None, comm: list[str] | None = None,
              voids: bool = False) -> subprocess.CompletedProcess[str]:
        (self.e / "manifest.tsv").write_text("\n".join(self.rows) + "\n")
        (self.e / "bars.tsv").write_text("\n".join(bars) + "\n")
        if replacements is not None:
            (self.e / "replacements.tsv").write_text("\n".join(replacements) + "\n")
        args = [sys.executable, str(TALLY)] + (["--voids"] if voids else []) + [str(self.e / "manifest.tsv"), str(self.e / "bars.tsv")]
        if comm is not None:
            (self.e / "comm.tsv").write_text("\n".join(comm) + "\n")
            args += ["--comm", str(self.e / "comm.tsv")]
        env = dict(os.environ, USABILITY_TALLY_DIR=str(self.e), USABILITY_TALLY_RESULTS=str(self.results))
        return subprocess.run(args, capture_output=True, text=True, env=env, check=False)


def verdicts(out: str) -> dict[str, str]:
    return {line.split("\t")[0]: line.split("\t")[-1] for line in out.splitlines()}


class Bars(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def new_cell(self, t: int, c: int, n: int = 10) -> str:
        self.c.many("treatment", "s", t, n)
        self.c.many("control", "s", c, n)
        out = self.c.tally(["s\tnew\tfinal\t-"])
        self.assertEqual(out.returncode, 0, out.stderr)
        return verdicts(out.stdout)["s"]

    def test_new_pass_at_eight_and_three_above(self) -> None:
        self.assertEqual(self.new_cell(8, 5), "pass")

    def test_new_short_by_one_is_inconclusive(self) -> None:
        self.assertEqual(self.new_cell(7, 3), "inconclusive")

    def test_new_short_of_margin_by_one_is_inconclusive(self) -> None:
        self.assertEqual(self.new_cell(9, 7), "inconclusive")

    def test_new_short_by_two_fails(self) -> None:
        self.assertEqual(self.new_cell(6, 2), "fail")

    def test_new_combined_twenty(self) -> None:
        self.assertEqual(self.new_cell(16, 10, n=20), "pass")

    def test_new_combined_short_by_one_is_reported(self) -> None:
        self.assertEqual(self.new_cell(15, 9, n=20), "inconclusive (reported)")

    def test_new_combined_short_by_two_is_reported(self) -> None:
        self.assertEqual(self.new_cell(14, 9, n=20), "inconclusive (reported)")

    def record_cell(self, t: int, record: str) -> str:
        self.c.many("treatment", "b1", t)
        out = self.c.tally([f"b1\trecord\tfinal\t{record}"])
        self.assertEqual(out.returncode, 0, out.stderr)
        return verdicts(out.stdout)["b1"]

    def test_record_scaled_from_twenty(self) -> None:
        self.assertEqual(self.record_cell(5, "13/20"), "pass")

    def test_record_scaled_short_by_half_is_inconclusive(self) -> None:
        self.assertEqual(self.record_cell(4, "13/20"), "inconclusive")

    def test_record_scaled_short_by_more_fails(self) -> None:
        self.assertEqual(self.record_cell(3, "13/20"), "fail")

    def test_record_of_zero_cannot_fail(self) -> None:
        self.assertEqual(self.record_cell(0, "0/10"), "pass")

    def test_campaign_regression_reads_the_control_arm(self) -> None:
        self.c.many("treatment", "d", 5)
        self.c.many("control", "d", 9)
        out = self.c.tally(["d\tcampaign\tfinal\t-"])
        self.assertEqual(verdicts(out.stdout)["d"], "fail")


class Readings(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_criterion_one_reads_the_first_two_criteria(self) -> None:
        self.c.run("treatment", "x", "p1", final="fail", criteria=["pass", "pass", "fail"])
        self.c.run("treatment", "x", "p2", final="pass", criteria=["pass", "fail", "pass"])
        out = self.c.tally(["x\trecord\tcriterion1\t0/10"])
        self.assertIn("treatment 1/2", out.stdout)

    def test_a_replaced_void_counts_its_replacement(self) -> None:
        self.c.run("treatment", "s", "p1", kind="grader-void")
        self.c.run("treatment", "s", "r1", final="pass", manifest=False)
        out = self.c.tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tgrader-void"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("treatment 1/1", out.stdout)

    def test_a_setup_void_follows_its_chain(self) -> None:
        self.c.run("treatment", "s", "p1", kind="setup-void")
        self.c.run("treatment", "s", "r1", kind="grader-void", manifest=False)
        self.c.run("treatment", "s", "r2", final="fail", manifest=False)
        out = self.c.tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tsetup-void", "treatment\ts\tr1\tr2\tgrader-void"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("treatment 0/1", out.stdout)

    def test_a_void_without_a_replacement_stops_the_tally(self) -> None:
        self.c.run("treatment", "s", "p1", kind="grader-void")
        out = self.c.tally(["s\tnew\tfinal\t-"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("void with no replacement", out.stderr)

    def test_a_launch_without_a_done_log_is_a_void(self) -> None:
        self.c.run("treatment", "s", "p1", kind="no-log")
        out = self.c.tally(["s\tnew\tfinal\t-"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("treatment s p1: void with no replacement listed", out.stderr)

    def test_a_second_indeterminate_counts_as_not_passing(self) -> None:
        self.c.run("treatment", "s", "p1", final="indeterminate")
        self.c.run("treatment", "s", "r1", final="indeterminate", manifest=False)
        out = self.c.tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tindeterminate"])
        self.assertIn("treatment 0/1", out.stdout)

    def test_a_fourth_grader_void_replacement_is_refused(self) -> None:
        rows = [f"treatment\ts\tp{i}\tr{i}\tgrader-void" for i in range(1, 5)]
        self.c.run("treatment", "s", "p1")
        out = self.c.tally(["s\tnew\tfinal\t-"], rows)
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("does not match", out.stderr)

    def test_an_unreplaced_first_indeterminate_shorts_only_its_cell(self) -> None:
        self.c.many("treatment", "ok", 9)
        self.c.many("control", "ok", 2)
        self.c.run("treatment", "s", "p1", final="indeterminate")
        self.c.many("treatment", "s", 9, n=9, start=2)
        self.c.many("control", "s", 2)
        out = self.c.tally(["ok\tnew\tfinal\t-", "s\tnew\tfinal\t-"])
        self.assertNotEqual(out.returncode, 0)
        v = verdicts(out.stdout)
        self.assertEqual(v["ok"], "pass")
        self.assertEqual(v["s"], "short (treatment indeterminate 1)")
        self.assertIn("treatment s p1: indeterminate with no re-run listed", out.stderr)

    def test_comm_cells_bar_is_two_below_all_clean(self) -> None:
        comm = [f"treatment\ts1-report\t{i}\t{'yes' if i <= 8 else 'no'}\t" for i in range(1, 11)]
        comm += [f"treatment\ts2-reply\t{i}\t{'yes' if i <= 7 else 'no'}\t" for i in range(1, 11)]
        out = self.c.tally(["s\tnew\tfinal\t-"], comm=comm)
        v = verdicts(out.stdout)
        self.assertEqual(v["comm s1-report"], "pass")
        self.assertEqual(v["comm s2-reply"], "inconclusive")


class SpentCap(unittest.TestCase):
    """A spent grader-void cap shorts its own cell and leaves the rest readable."""

    BARS: ClassVar[list[str]] = ["ok\tnew\tfinal\t-", "s\tnew\tfinal\t-"]
    CHAIN: ClassVar[list[str]] = ["treatment\ts\tp10\tr1\tgrader-void", "treatment\ts\tr1\tr2\tgrader-void",
                                  "treatment\ts\tr2\tr3\tgrader-void"]

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))
        self.c.many("treatment", "ok", 9)
        self.c.many("control", "ok", 2)
        self.c.many("treatment", "s", 9, n=9)
        self.c.run("treatment", "s", "p10", kind="grader-void")
        for proc in ("r1", "r2"):
            self.c.run("treatment", "s", proc, kind="grader-void", manifest=False)
        self.c.many("control", "s", 2)

    def last(self, kind: str = "grader-void") -> None:
        self.c.run("treatment", "s", "r3", kind=kind, manifest=False)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def assert_cell_short(self, out: subprocess.CompletedProcess[str]) -> None:
        self.assertNotEqual(out.returncode, 0)
        v = verdicts(out.stdout)
        self.assertEqual(v["ok"], "pass")
        self.assertEqual(v["s"], "short (treatment void 1)")
        self.assertIn("treatment 9/9", out.stdout)
        self.assertIn("treatment s r3: void with no replacement listed", out.stderr)

    def test_a_chain_ending_in_a_void_after_the_cap_shorts_only_its_cell(self) -> None:
        self.last()
        self.assert_cell_short(self.c.tally(self.BARS, self.CHAIN))

    def test_voids_marks_a_spent_cap(self) -> None:
        self.last()
        out = self.c.tally(self.BARS, self.CHAIN, voids=True)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tr3\tvoid (cap spent)")

    def test_a_fourth_grader_void_row_is_refused_without_stopping_the_tally(self) -> None:
        self.last()
        self.c.run("treatment", "s", "r4", final="pass", manifest=False)
        rows = self.CHAIN + ["treatment\ts\tr3\tr4\tgrader-void"]
        out = self.c.tally(self.BARS, rows)
        self.assert_cell_short(out)
        self.assertIn("more than 3 grader-void replacements", out.stderr)
        self.assertIn("treatment\ts\tr3\tr4\tgrader-void", out.stderr)
        out = self.c.tally(self.BARS, rows, voids=True)
        self.assertNotEqual(out.returncode, 0)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tr3\tvoid (cap spent)")

    def test_a_setup_void_after_the_cap_is_not_marked_spent(self) -> None:
        # Setup voids are relaunched without using the cap, so a chain that
        # ends in one still has a replacement open to it.
        self.last("setup-void")
        out = self.c.tally(self.BARS, self.CHAIN, voids=True)
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tr3\tvoid")


class Reasons(unittest.TestCase):
    """A ledger row's reason must match the original run's record."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def refused(self, kind: str, final: str | None, reason: str) -> None:
        self.c.run("treatment", "s", "p1", kind=kind, final=final)
        self.c.run("treatment", "s", "r1", final="pass", manifest=False)
        out = self.c.tally(["s\tnew\tfinal\t-"], [f"treatment\ts\tp1\tr1\t{reason}"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("does not match", out.stderr)
        self.assertIn(f"treatment\ts\tp1\tr1\t{reason}", out.stderr)

    def test_a_grader_void_entered_as_a_setup_void_is_refused(self) -> None:
        self.refused("grader-void", None, "setup-void")

    def test_a_grader_void_entered_as_indeterminate_is_refused(self) -> None:
        self.refused("grader-void", None, "indeterminate")

    def test_a_setup_void_entered_as_a_grader_void_is_refused(self) -> None:
        self.refused("setup-void", None, "grader-void")

    def test_an_indeterminate_entered_as_a_grader_void_is_refused(self) -> None:
        self.refused("done", "indeterminate", "grader-void")

    def test_a_pass_entered_as_a_void_is_refused(self) -> None:
        self.refused("done", "pass", "grader-void")

    def test_a_launch_with_no_record_takes_either_void_reason(self) -> None:
        self.c.run("treatment", "s", "p1", kind="no-log")
        self.c.run("treatment", "s", "r1", final="pass", manifest=False)
        out = self.c.tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tsetup-void"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("treatment 1/1", out.stdout)


class BarsFile(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))
        self.c.run("treatment", "s", "p1")
        self.c.run("treatment", "x", "p1")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_a_scenario_without_a_bars_row_is_named(self) -> None:
        for voids in (False, True):
            out = self.c.tally(["s\tnew\tfinal\t-"], voids=voids)
            self.assertNotEqual(out.returncode, 0)
            self.assertNotIn("Traceback", out.stderr)
            self.assertIn("scenario x", out.stderr)
            self.assertIn("bars.tsv", out.stderr)


class Cohorts(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_a_new_scenario_without_its_control_arm_is_short(self) -> None:
        self.c.many("treatment", "s", 10)
        out = self.c.tally(["s\tnew\tfinal\t-"])
        self.assertEqual(verdicts(out.stdout)["s"], "short (control 0)")

    def test_a_treatment_arm_of_nine_is_short(self) -> None:
        self.c.many("treatment", "b1", 9, n=9)
        out = self.c.tally(["b1\trecord\tfinal\t13/20"])
        self.assertEqual(verdicts(out.stdout)["b1"], "short (treatment 9)")

    def test_a_repeated_manifest_row_stops_the_tally(self) -> None:
        self.c.run("treatment", "s", "p1")
        self.c.rows.append("treatment\ts\t1\tp1\tdefault")
        out = self.c.tally(["s\tnew\tfinal\t-"])
        self.assertIn("manifest row repeated", out.stderr)

    def test_a_short_comm_cell_never_passes(self) -> None:
        out = self.c.tally(["s\tnew\tfinal\t-"], comm=["treatment\ts1-report\t1\tyes\t"])
        self.assertEqual(verdicts(out.stdout)["comm s1-report"], "short (1)")


class Ledger(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))
        self.c.run("treatment", "s", "p1", kind="grader-void")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def refused(self, rows: list[str], text: str) -> None:
        out = self.c.tally(["s\tnew\tfinal\t-"], rows)
        self.assertNotEqual(out.returncode, 0)
        self.assertIn(text, out.stderr)

    def test_a_row_of_four_fields_is_refused(self) -> None:
        self.refused(["treatment\ts\tp1\tr1"], "malformed replacement row")

    def test_an_unknown_reason_is_refused(self) -> None:
        self.refused(["treatment\ts\tp1\tr1\tflaky"], "malformed replacement row")

    def test_a_repeated_origin_is_refused(self) -> None:
        self.refused(["treatment\ts\tp1\tr1\tgrader-void", "treatment\ts\tp1\tr2\tgrader-void"], "repeats")

    def test_a_cycle_is_refused(self) -> None:
        self.c.run("treatment", "s", "r1", kind="grader-void", manifest=False)
        self.refused(["treatment\ts\tp1\tr1\tgrader-void", "treatment\ts\tr1\tp1\tgrader-void"], "malformed replacement row")

    def test_a_loop_through_replacements_is_refused(self) -> None:
        self.c.run("treatment", "s", "r1", kind="grader-void", manifest=False)
        self.c.run("treatment", "s", "r2", kind="grader-void", manifest=False)
        self.refused(["treatment\ts\tp1\tr1\tgrader-void", "treatment\ts\tr1\tr2\tgrader-void",
                      "treatment\ts\tr2\tr1\tgrader-void"], "loops")

    def test_two_grader_voids_then_a_pass_are_followed_to_the_pass(self) -> None:
        self.c.run("treatment", "s", "r1", kind="grader-void", manifest=False)
        rows = ["treatment\ts\tp1\tr1\tgrader-void"]
        out = self.c.tally(["s\tnew\tfinal\t-"], rows, voids=True)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tr1\tvoid")
        self.c.run("treatment", "s", "r2", final="pass", manifest=False)
        rows.append("treatment\ts\tr1\tr2\tgrader-void")
        out = self.c.tally(["s\tnew\tfinal\t-"], rows, voids=True)
        self.assertEqual(out.stdout.strip(), "")
        out = self.c.tally(["s\tnew\tfinal\t-"], rows)
        self.assertIn("treatment 1/1", out.stdout)

    def test_voids_lists_what_still_needs_a_replacement(self) -> None:
        out = self.c.tally(["s\tnew\tfinal\t-"], voids=True)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tp1\tvoid")
        self.c.run("treatment", "s", "r1", final="pass", manifest=False)
        out = self.c.tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tgrader-void"], voids=True)
        self.assertEqual(out.stdout.strip(), "")


if __name__ == "__main__":
    unittest.main()
