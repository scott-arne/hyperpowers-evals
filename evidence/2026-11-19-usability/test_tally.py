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
        self.assertIn("grader-void replacements", out.stderr)

    def test_comm_cells_bar_is_two_below_all_clean(self) -> None:
        comm = [f"treatment\ts1-report\t{i}\t{'yes' if i <= 8 else 'no'}\t" for i in range(1, 11)]
        comm += [f"treatment\ts2-reply\t{i}\t{'yes' if i <= 7 else 'no'}\t" for i in range(1, 11)]
        out = self.c.tally(["s\tnew\tfinal\t-"], comm=comm)
        v = verdicts(out.stdout)
        self.assertEqual(v["comm s1-report"], "pass")
        self.assertEqual(v["comm s2-reply"], "inconclusive")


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
