"""Tests for tally.py: readings, replacements, the void cap, scaling and the bars.

Run: ``python3 -m unittest test_tally`` from this directory. Each case builds
a throwaway campaign directory and results tree and runs tally.py as a
subprocess with the two directory overrides, so nothing under the real
``results/`` or ``logs/`` is read. ``CommRuns`` runs copies of the comm
scripts in a throwaway directory against a stub ``claude``, so no session
starts and nothing under the real comm or scratch directories is touched.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from typing import ClassVar

TALLY = Path(__file__).resolve().parent / "tally.py"
COMM = Path(__file__).resolve().parent / "comm"
# Stands in for claude: records the call, then writes the run's message unless
# the run (<arm>/<scenario>-r<rep>) is listed in $STUB_DIR/fail.
STUB_CLAUDE = """#!/bin/bash
run=$(dirname "$CLAUDE_CONFIG_DIR")
name="$(basename "$(dirname "$run")")/$(basename "$run")"
echo "$name" >> "$STUB_DIR/calls"
grep -qxF "$name" "$STUB_DIR/fail" 2>/dev/null && exit 1
echo hello > "$run/message.md"
grep -qxF "$name" "$STUB_DIR/failafter" 2>/dev/null && exit 3
exit 0
"""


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
            kind: str = "done", manifest: bool = True, stage: str | None = None,
            checks: list[dict[str, object]] | None = None, questions: int | None = None) -> None:
        """Write one run's log and record.

        :param kind: ``done``, ``setup-void``, ``grader-void``, ``null-gauntlet``
            or ``no-log``.
        :param stage: For ``null-gauntlet``, the ``error.stage`` quorum
            recorded, or None for a pre-check assertion failure (no error).
        :param checks: For ``done``, the verdict's ``checks`` records.
        :param questions: For ``done``, write a ``trajectory.json`` whose one
            ``AskUserQuestion`` call holds this many questions; None writes none.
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
        if kind == "null-gauntlet":
            # Quorum's other null-Gauntlet records: a pre-check failure or
            # crash, a stopped run, a runner exception (src/runner/index.ts,
            # src/runner/stopped.ts).
            verdict = {"schema": 1, "gauntlet": None, "final": "indeterminate",
                       "error": {"stage": stage, "message": "x"} if stage else None}
        if kind == "done" and checks is not None:
            verdict["checks"] = checks
        (d / "verdict.json").write_text(json.dumps(verdict))
        if kind == "done":
            r = d / "gauntlet-agent" / "results" / "g1"
            r.mkdir(parents=True)
            entries = [{"verdict": v} for v in (criteria or ["pass", "pass", "pass"])]
            (r / "result.json").write_text(json.dumps({"criteria": entries}))
            if questions is not None:
                call = {"tool_call_id": "t", "function_name": "AskUserQuestion",
                        "arguments": {"questions": [{"question": f"q{i}?"} for i in range(questions)]}}
                steps = [{"step_id": 1, "source": "user", "message": "go"},
                         {"step_id": 2, "source": "agent", "tool_calls": [call]}]
                (d / "trajectory.json").write_text(json.dumps({"schema_version": "ATIF-v1.7", "steps": steps}))

    def many(self, arm: str, scen: str, passes: int, n: int = 10, start: int = 1, **kw: object) -> None:
        for i in range(start, start + n):
            self.run(arm, scen, f"p{i}", final="pass" if i - start < passes else "fail", **kw)  # type: ignore[arg-type]

    def tally(self, bars: list[str], replacements: list[str] | None = None, comm: list[str] | None = None,
              voids: bool = False, trailing: bool = False,
              extra: list[str] | None = None) -> subprocess.CompletedProcess[str]:
        (self.e / "manifest.tsv").write_text("\n".join(self.rows) + "\n")
        (self.e / "bars.tsv").write_text("\n".join(bars) + "\n")
        if replacements is not None:
            (self.e / "replacements.tsv").write_text("\n".join(replacements) + "\n")
        args = [sys.executable, str(TALLY)] + (["--voids"] if voids and not trailing else []) + [str(self.e / "manifest.tsv"), str(self.e / "bars.tsv")]
        if voids and trailing:
            args.append("--voids")
        args += extra or []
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

    def test_new_combined_short_by_one_fails(self) -> None:
        # The spec's tables: an extended measure short of its extended bar fails.
        self.assertEqual(self.new_cell(15, 9, n=20), "fail")

    def test_new_combined_short_by_two_fails(self) -> None:
        self.assertEqual(self.new_cell(14, 9, n=20), "fail")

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

    def test_a_passing_run_filed_as_a_grader_void_stops_the_tally(self) -> None:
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

    def test_voids_is_accepted_after_the_files(self) -> None:
        self.last()
        out = self.c.tally(self.BARS, self.CHAIN, voids=True, trailing=True)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tr3\tvoid (cap spent)")

    def test_an_unknown_option_is_a_usage_error(self) -> None:
        self.last()
        out = self.c.tally(self.BARS, self.CHAIN, extra=["--void"])
        self.assertEqual(out.returncode, 2, out.stderr)
        self.assertIn("usage", out.stderr.lower())
        self.assertEqual(out.stdout, "")

    def test_a_launch_with_no_record_at_a_spent_cap_reads_cap_spent(self) -> None:
        # With no record the launch can only be filed as a grader void, so it
        # counts against the same cap as one with a grader-void reading.
        self.last("no-log")
        out = self.c.tally(self.BARS, self.CHAIN, voids=True)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tr3\tvoid (cap spent)")
        out = self.c.tally(self.BARS, self.CHAIN)
        self.assertIn("treatment s r3: void with no replacement listed (grader-void cap spent)", out.stderr)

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

    def test_a_row_repeating_a_refused_rows_origin_is_refused(self) -> None:
        # The refused fourth row never enters the ledger, so without its own
        # record of origins a later row from r3 would pass the repeat check.
        self.last()
        self.c.run("treatment", "s", "r4", final="pass", manifest=False)
        self.c.run("treatment", "s", "r5", final="pass", manifest=False)
        rows = self.CHAIN + ["treatment\ts\tr3\tr4\tgrader-void", "treatment\ts\tr3\tr5\tindeterminate"]
        out = self.c.tally(self.BARS, rows)
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("replacement row repeats or points at its own origin", out.stderr)
        self.assertIn("treatment\ts\tr3\tr5\tindeterminate", out.stderr)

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

    def test_a_launch_with_no_record_takes_the_grader_void_reason(self) -> None:
        self.c.run("treatment", "s", "p1", kind="no-log")
        self.c.run("treatment", "s", "r1", final="pass", manifest=False)
        out = self.c.tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tgrader-void"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("treatment 1/1", out.stdout)

    def test_a_launch_with_no_record_entered_as_a_setup_void_is_refused(self) -> None:
        # Nothing shows that no agent started, so it cannot skip the cap.
        self.refused("no-log", None, "setup-void")


class NullGauntlet(unittest.TestCase):
    """Only a setup failure is a setup void; quorum's other null-Gauntlet
    records left no Gauntlet reading and are held to the grader-void cap."""

    STAGES: ClassVar[list[str | None]] = ["checks", "stopped", "teardown", "unknown", "capture", None]

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def campaign(self, stage: str | None) -> Campaign:
        root = self.root / str(stage)
        root.mkdir()
        c = Campaign(root)
        c.run("treatment", "s", "p1", kind="null-gauntlet", stage=stage)
        c.run("treatment", "s", "r1", final="pass", manifest=False)
        return c

    def test_a_non_setup_null_gauntlet_entered_as_a_setup_void_is_refused(self) -> None:
        for stage in self.STAGES:
            with self.subTest(stage=stage):
                out = self.campaign(stage).tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tsetup-void"])
                self.assertNotEqual(out.returncode, 0)
                self.assertIn("does not match the run's record (grader-void)", out.stderr)

    def test_a_non_setup_null_gauntlet_is_replaced_as_a_grader_void(self) -> None:
        for stage in self.STAGES:
            with self.subTest(stage=stage):
                out = self.campaign(stage).tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tgrader-void"])
                self.assertEqual(out.returncode, 0, out.stderr)
                self.assertIn("treatment 1/1", out.stdout)

    def test_a_non_setup_null_gauntlet_counts_against_the_cap(self) -> None:
        c = Campaign(self.root / "cap")
        c.run("treatment", "s", "p1", kind="null-gauntlet", stage="stopped")
        rows = []
        for i in range(1, 4):
            c.run("treatment", "s", f"r{i}", kind="null-gauntlet", stage="stopped", manifest=False)
            rows.append(f"treatment\ts\t{'p1' if i == 1 else f'r{i - 1}'}\tr{i}\tgrader-void")
        out = c.tally(["s\tnew\tfinal\t-"], rows, voids=True)
        self.assertEqual(out.stdout.strip(), "treatment\ts\tr3\tvoid (cap spent)")

    def test_a_setup_stage_null_gauntlet_is_still_a_setup_void(self) -> None:
        out = self.campaign("setup").tally(["s\tnew\tfinal\t-"], ["treatment\ts\tp1\tr1\tsetup-void"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("treatment 1/1", out.stdout)


class CommRows(unittest.TestCase):
    """The comm hand-read file is validated before anything is counted."""

    BARS: ClassVar[list[str]] = ["s\tnew\tfinal\t-", "s1-report\tcomm\thandread\t10/10"]

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))
        self.c.many("treatment", "s", 9)
        self.c.many("control", "s", 2)

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def refused(self, comm: list[str], text: str) -> None:
        out = self.c.tally(self.BARS, comm=comm)
        self.assertNotEqual(out.returncode, 0)
        self.assertNotIn("Traceback", out.stderr)
        self.assertIn(text, out.stderr)
        self.assertEqual(out.stdout, "")

    def test_ten_copies_of_one_row_are_refused(self) -> None:
        self.refused(["treatment\ts1-report\t1\tyes\t"] * 10, "comm row repeats")

    def test_a_rep_and_its_replacement_are_refused(self) -> None:
        comm = [f"treatment\ts1-report\t{i}\tyes\t" for i in range(1, 11)] + ["treatment\ts1-report\t3r1\tyes\t"]
        self.refused(comm, "comm row repeats")

    def test_a_flag_other_than_yes_or_no_is_refused(self) -> None:
        self.refused(["treatment\ts1-report\t1\tYes\t"], "malformed comm row")

    def test_a_row_of_four_fields_is_refused(self) -> None:
        self.refused(["treatment\ts1-report\t1\tyes"], "malformed comm row")

    def test_an_unknown_arm_is_refused(self) -> None:
        self.refused(["treatmnt\ts1-report\t1\tyes\t"], "malformed comm row")

    def test_a_bad_rep_is_refused(self) -> None:
        self.refused(["treatment\ts1-report\tone\tyes\t"], "malformed comm row")

    def test_a_replacement_rep_stands_in_for_its_void(self) -> None:
        comm = [f"treatment\ts1-report\t{i}\tyes\t" for i in range(1, 10)] + ["treatment\ts1-report\t10r1\tno\tbold label"]
        out = self.c.tally(self.BARS, comm=comm)
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertIn("treatment clean 9/10", out.stdout)


class CommRuns(unittest.TestCase):
    """A failed comm run keeps its record; a rerun goes through the ledger."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        self.comm = root / "e" / "comm"
        self.comm.mkdir(parents=True)
        for name in ("run-comm.sh", "campaign.sh"):
            shutil.copy(COMM / name, self.comm / name)
        self.root = root / "root"
        for arm in ("control", "treatment"):
            skill = self.root / "arms" / arm / "skills" / "communication"
            skill.mkdir(parents=True)
            (skill / "SKILL.md").write_text("skill\n")
        self.stub = root / "stub"
        self.stub.mkdir()
        (self.stub / "claude").write_text(STUB_CLAUDE)
        (self.stub / "claude").chmod(0o755)
        (self.stub / "fail").write_text("control/s1-report-r1\n")
        self.env = dict(os.environ, USABILITY_EVAL_ROOT=str(self.root), STUB_DIR=str(self.stub),
                        PATH=f"{self.stub}{os.pathsep}{os.environ['PATH']}")

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def sh(self, script: str, *args: str) -> subprocess.CompletedProcess[str]:
        return subprocess.run(["bash", str(self.comm / script), *args], capture_output=True, text=True,
                              env=self.env, check=False)

    def calls(self) -> list[str]:
        f = self.stub / "calls"
        return f.read_text().split() if f.exists() else []

    def ledger(self) -> str:
        return (self.comm / "replacements.tsv").read_text()

    def first_void(self) -> Path:
        """Run control s1-report rep 1, which fails, and mark its record."""
        out = self.sh("run-comm.sh", "control", "s1-report", "1")
        self.assertEqual(out.returncode, 1)
        run = self.root / "comm" / "runs" / "control" / "s1-report-r1"
        self.assertIn("no message file", (run / "status.txt").read_text())
        (run / "marker").write_text("first attempt\n")
        return run

    def test_a_run_that_writes_then_fails_publishes_nothing(self) -> None:
        (self.stub / "fail").write_text("")
        (self.stub / "failafter").write_text("control/s1-report-r1\n")
        out = self.sh("run-comm.sh", "control", "s1-report", "1")
        self.assertNotEqual(out.returncode, 0)
        run = self.root / "comm" / "runs" / "control" / "s1-report-r1"
        self.assertTrue((run / "message.md").exists())
        self.assertFalse((self.comm.parent / "comm-runs" / "control" / "s1-report-r1.md").exists())
        self.assertIn("exit=3", (run / "status.txt").read_text())

    def test_a_failed_rep_is_refused_rather_than_rerun_in_place(self) -> None:
        run = self.first_void()
        (self.stub / "fail").write_text("")
        out = self.sh("run-comm.sh", "control", "s1-report", "1")
        self.assertEqual(out.returncode, 1)
        self.assertIn("replacements.tsv", out.stderr)
        self.assertTrue((run / "marker").exists())
        self.assertEqual(self.calls(), ["control/s1-report-r1"])

    def test_a_campaign_after_an_interrupted_void_replaces_it(self) -> None:
        run = self.first_void()
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertTrue((run / "marker").exists())
        self.assertEqual(self.ledger(), "control\ts1-report\t1\t1r1\tno message file\n")
        self.assertEqual(sorted(self.calls()),
                         ["control/s1-report-r1", "control/s1-report-r1r1", "treatment/s1-report-r1"])
        self.assertTrue((self.comm.parent / "comm-runs" / "control" / "s1-report-r1r1.md").exists())

    def test_a_restarted_campaign_neither_reruns_nor_relists(self) -> None:
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(self.ledger(), "control\ts1-report\t1\t1r1\tno message file\n")
        run = self.root / "comm" / "runs" / "control" / "s1-report-r1"
        (run / "marker").write_text("first attempt\n")
        before = self.calls()
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(self.ledger(), "control\ts1-report\t1\t1r1\tno message file\n")
        self.assertEqual(self.calls(), before)
        self.assertTrue((run / "marker").exists())

    def test_a_restart_after_the_cap_is_spent_lists_nothing_new(self) -> None:
        (self.stub / "fail").write_text("".join(f"control/s1-report-r1{k}\n" for k in ("", "r1", "r2", "r3")))
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 0, out.stderr)
        rows = self.ledger()
        self.assertEqual(rows.count("\n"), 3)
        before = self.calls()
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(self.ledger(), rows)
        self.assertEqual(self.calls(), before)
        self.assertEqual((self.comm / "voids-unreplaced.txt").read_text(), "control s1-report r1\n")

    def test_comm_arms_limits_the_campaign_to_the_arms_it_names(self) -> None:
        self.env["COMM_ARMS"] = "treatment"
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(self.calls(), ["treatment/s1-report-r1"])

    def test_an_unknown_comm_arm_is_refused(self) -> None:
        self.env["COMM_ARMS"] = "stage1"
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 2)
        self.assertIn("COMM_ARMS", out.stderr)
        self.assertEqual(self.calls(), [])

    def test_a_repeated_comm_arm_is_refused(self) -> None:
        # A repeated arm would launch two sessions into one run directory.
        self.env["COMM_ARMS"] = "treatment treatment"
        out = self.sh("campaign.sh", "1", "1", "s1-report")
        self.assertEqual(out.returncode, 2)
        self.assertIn("COMM_ARMS", out.stderr)
        self.assertEqual(self.calls(), [])

    def test_an_unknown_scenario_is_refused(self) -> None:
        # A typo would make every launch fail and be booked as exhausted voids.
        out = self.sh("campaign.sh", "1", "1", "s1-reprot")
        self.assertEqual(out.returncode, 2)
        self.assertIn("s1-reprot", out.stderr)
        self.assertEqual(self.calls(), [])
        self.assertFalse((self.comm / "replacements.tsv").exists())

    def test_a_repeated_scenario_is_refused(self) -> None:
        # A repeated scenario would launch the same rep twice into one run directory.
        out = self.sh("campaign.sh", "1", "2", "s1-report", "s1-report")
        self.assertEqual(out.returncode, 2)
        self.assertIn("s1-report", out.stderr)
        self.assertEqual(self.calls(), [])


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
        out = self.c.tally(["s\tnew\tfinal\t-", "s1-report\tcomm\thandread\t10/10"], comm=["treatment\ts1-report\t1\tyes\t"])
        self.assertEqual(verdicts(out.stdout)["comm s1-report"], "short (1)")


class RoundTwoBars(unittest.TestCase):
    """The round two kinds: new-record, attribution and comm records."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def cell(self, bars: list[str], scen: str) -> str:
        out = self.c.tally(bars)
        self.assertEqual(out.returncode, 0, out.stderr)
        return verdicts(out.stdout)[scen]

    def test_new_record_passes_at_eight_over_a_record_of_zero(self) -> None:
        self.c.many("treatment", "s", 8)
        self.assertEqual(self.cell(["s\tnew-record\tfinal\t0/10"], "s"), "pass")

    def test_new_record_short_by_one_is_inconclusive(self) -> None:
        self.c.many("treatment", "s", 7)
        self.assertEqual(self.cell(["s\tnew-record\tfinal\t0/10"], "s"), "inconclusive")

    def test_new_record_extended_passes_at_sixteen(self) -> None:
        self.c.many("treatment", "s", 16, n=20)
        self.assertEqual(self.cell(["s\tnew-record\tfinal\t0/10"], "s"), "pass")

    def test_new_record_extended_short_by_one_fails(self) -> None:
        self.c.many("treatment", "s", 15, n=20)
        self.assertEqual(self.cell(["s\tnew-record\tfinal\t0/10"], "s"), "fail")

    def test_record_extended_at_its_bar_passes(self) -> None:
        # A record of 7/10 doubles to 14/20, so the extended bar is 10 of 20.
        self.c.many("treatment", "k", 10, n=20)
        self.assertEqual(self.cell(["k\trecord\tfinal\t7/10"], "k"), "pass")

    def test_record_extended_short_by_one_fails(self) -> None:
        self.c.many("treatment", "k", 9, n=20)
        self.assertEqual(self.cell(["k\trecord\tfinal\t7/10"], "k"), "fail")

    def attribution(
        self, t: int, s: int, n: int = 20, sn: int = 20
    ) -> subprocess.CompletedProcess[str]:
        self.c.many("treatment", "b1", t, n=n)
        self.c.many("stage1", "b1", s, n=sn)
        return self.c.tally(["b1\tattribution\tfinal\t-"])

    def test_attribution_candidate_at_nine_releases(self) -> None:
        out = self.attribution(9, 20)
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(verdicts(out.stdout)["b1"], "release")

    def test_attribution_stage1_four_above_blames_the_text(self) -> None:
        out = self.attribution(8, 12)
        self.assertEqual(verdicts(out.stdout)["b1"], "text")
        self.assertIn("b1\ttreatment 8/20\tstage1 12/20\ttext", out.stdout)

    def test_attribution_stage1_three_above_is_drift(self) -> None:
        self.assertEqual(verdicts(self.attribution(8, 11).stdout)["b1"], "drift")

    def test_attribution_needs_twenty_in_each_arm(self) -> None:
        self.assertEqual(verdicts(self.attribution(5, 9, n=10).stdout)["b1"], "short (treatment 10)")

    def test_attribution_complete_candidate_at_bar_releases_whatever_stage1_reads(self) -> None:
        self.assertEqual(verdicts(self.attribution(9, 5, sn=15).stdout)["b1"], "release")

    def test_attribution_below_bar_with_short_stage1_is_short(self) -> None:
        self.assertEqual(verdicts(self.attribution(8, 5, sn=15).stdout)["b1"], "short (stage1 15)")

    def test_new_record_scaled_fraction_short_by_one_is_inconclusive(self) -> None:
        # A record of 13/20 read at n=10 is 6.5: the bar is 8 and 3 above 6.5, so 10.
        self.c.many("treatment", "s", 9)
        self.assertEqual(self.cell(["s\tnew-record\tfinal\t13/20"], "s"), "inconclusive")

    def test_new_record_scaled_fraction_at_bar_passes(self) -> None:
        self.c.many("treatment", "s", 10)
        self.assertEqual(self.cell(["s\tnew-record\tfinal\t13/20"], "s"), "pass")

    def comm(self, s1: int, s2: int, n: int = 10) -> dict[str, str]:
        self.c.many("treatment", "s", 8)
        self.c.many("control", "s", 5)
        rows = [f"treatment\ts1-report\t{i}\t{'yes' if i <= s1 else 'no'}\t" for i in range(1, n + 1)]
        rows += [f"treatment\ts2-reply\t{i}\t{'yes' if i <= s2 else 'no'}\t" for i in range(1, n + 1)]
        bars = ["s\tnew\tfinal\t-", "s1-report\tcomm\thandread\t10/10", "s2-reply\tcomm\thandread\t8/10"]
        out = self.c.tally(bars, comm=rows)
        self.assertEqual(out.returncode, 0, out.stderr)
        return verdicts(out.stdout)

    def test_comm_cells_read_their_own_records(self) -> None:
        v = self.comm(8, 6)
        self.assertEqual(v["comm s1-report"], "pass")
        self.assertEqual(v["comm s2-reply"], "pass")

    def test_comm_cell_one_below_its_bar_is_inconclusive(self) -> None:
        self.assertEqual(self.comm(10, 5)["comm s2-reply"], "inconclusive")

    def test_comm_extended_bars_are_sixteen_and_twelve(self) -> None:
        v = self.comm(16, 12, n=20)
        self.assertEqual(v["comm s1-report"], "pass")
        self.assertEqual(v["comm s2-reply"], "pass")

    def test_comm_extended_short_fails(self) -> None:
        v = self.comm(15, 11, n=20)
        self.assertEqual(v["comm s1-report"], "fail")
        self.assertEqual(v["comm s2-reply"], "fail")

    def test_a_comm_cell_without_a_comm_row_is_named(self) -> None:
        self.c.many("treatment", "s", 8)
        self.c.many("control", "s", 5)
        out = self.c.tally(["s\tnew\tfinal\t-"], comm=["treatment\ts1-report\t1\tyes\t"])
        self.assertNotEqual(out.returncode, 0)
        self.assertNotIn("Traceback", out.stderr)
        self.assertIn("comm scenario s1-report has no comm row", out.stderr)
        self.assertEqual(out.stdout, "")

    def test_an_unknown_kind_is_refused(self) -> None:
        self.c.run("treatment", "s", "p1")
        out = self.c.tally(["s\tregression\tfinal\t-"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("malformed bars row", out.stderr)

    def test_a_record_kind_without_a_record_is_refused(self) -> None:
        self.c.run("treatment", "s", "p1")
        out = self.c.tally(["s\tnew-record\tfinal\t-"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("malformed bars row", out.stderr)

    def test_malformed_kind_reading_record_combinations_are_refused(self) -> None:
        self.c.run("treatment", "s", "p1")
        for row in ("s\tnew\thandread\t-", "s\tnew\tfinal\t3/10", "s\trecord\tfinal\t11/10",
                    "s\tattribution\tfinal\t9/20", "s1-report\tcomm\tfinal\t10/10"):
            out = self.c.tally(["s\tnew\tfinal\t-", row] if row.startswith("s1") else [row])
            self.assertNotEqual(out.returncode, 0, row)
            self.assertIn("malformed bars row", out.stderr, row)

    def test_comm_rows_without_the_hand_read_file_are_refused(self) -> None:
        self.c.many("treatment", "s", 8)
        self.c.many("control", "s", 5)
        out = self.c.tally(["s\tnew\tfinal\t-", "s1-report\tcomm\thandread\t10/10"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("pass the hand-read file with --comm", out.stderr)
        self.assertEqual(out.stdout, "")

    def test_comm_rows_still_allow_voids_without_the_hand_read_file(self) -> None:
        self.c.many("treatment", "s", 8)
        self.c.many("control", "s", 5)
        out = self.c.tally(["s\tnew\tfinal\t-", "s1-report\tcomm\thandread\t10/10"], voids=True)
        self.assertEqual(out.returncode, 0, out.stderr)

    def test_a_comm_row_without_treatment_rows_is_named(self) -> None:
        self.c.many("treatment", "s", 8)
        self.c.many("control", "s", 5)
        bars = ["s\tnew\tfinal\t-", "s1-report\tcomm\thandread\t10/10", "s2-reply\tcomm\thandread\t8/10"]
        out = self.c.tally(bars, comm=[f"treatment\ts1-report\t{i}\tyes\t" for i in range(1, 11)])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("comm row s2-reply", out.stderr)
        self.assertEqual(out.stdout, "")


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

    def test_one_replacement_named_by_two_origins_is_refused(self) -> None:
        self.c.run("treatment", "s", "p2", kind="grader-void")
        self.c.run("treatment", "s", "r1", final="pass", manifest=False)
        self.refused(["treatment\ts\tp1\tr1\tgrader-void", "treatment\ts\tp2\tr1\tgrader-void"],
                     "named by more than one origin")

    def test_a_cycle_is_refused(self) -> None:
        self.c.run("treatment", "s", "r1", kind="grader-void", manifest=False)
        self.refused(["treatment\ts\tp1\tr1\tgrader-void", "treatment\ts\tr1\tp1\tgrader-void"], "malformed replacement row")

    def test_a_loop_through_replacements_is_refused(self) -> None:
        # A loop back into the chain names a replacement twice, so the ledger
        # check refuses it before resolve() could walk it.
        self.c.run("treatment", "s", "r1", kind="grader-void", manifest=False)
        self.c.run("treatment", "s", "r2", kind="grader-void", manifest=False)
        self.refused(["treatment\ts\tp1\tr1\tgrader-void", "treatment\ts\tr1\tr2\tgrader-void",
                      "treatment\ts\tr2\tr1\tgrader-void"], "named by more than one origin")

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


def post(check: str, arg: str, passed: bool, phase: str = "post") -> dict[str, object]:
    """One check record as quorum writes it into ``verdict.json``."""
    return {"check": check, "args": [arg], "negated": False, "passed": passed, "detail": None, "phase": phase}


class PlanCReadings(unittest.TestCase):
    """The ``criterion:<i>/<n>`` and ``check:<verb>:<arg1>`` readings."""

    CMD = "test -f src/pages/deploys.js && node --test"
    CHECK_BARS: ClassVar[list[str]] = [f"y\trecord\tcheck:command-succeeds:{CMD}\t0/10"]

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def test_criterion_i_of_n_reads_the_ith_entry(self) -> None:
        self.c.run("treatment", "x", "p1", final="fail", criteria=["fail", "pass", "fail"])
        self.c.run("treatment", "x", "p2", final="pass", criteria=["pass", "fail", "pass"])
        out = self.c.tally(["x\trecord\tcriterion:2/3\t0/10"])
        self.assertIn("x\tcriterion:2/3\ttreatment 1/2\t", out.stdout)

    def test_criterion_i_of_n_reads_indeterminate_for_a_list_of_another_length(self) -> None:
        self.c.run("treatment", "x", "p1", criteria=["pass", "pass"])
        out = self.c.tally(["x\trecord\tcriterion:2/3\t0/10"], voids=True)
        self.assertEqual(out.stdout, "treatment\tx\tp1\tindeterminate (criterion:2/3)\n")

    def test_check_reads_the_matching_post_record(self) -> None:
        self.c.run("treatment", "y", "p1", final="fail", checks=[
            post("command-succeeds", self.CMD, True), post("command-succeeds", "other", False),
            post("command-succeeds", self.CMD, False, phase="pre")])
        self.c.run("treatment", "y", "p2", final="pass", checks=[
            post("command-succeeds", self.CMD, False), post("file-exists", self.CMD, True)])
        out = self.c.tally(self.CHECK_BARS)
        self.assertIn(f"y\tcheck:command-succeeds:{self.CMD}\ttreatment 1/2\t", out.stdout)

    def test_check_reads_indeterminate_for_no_match_and_for_two(self) -> None:
        self.c.run("treatment", "y", "p1", checks=[post("command-succeeds", "other", True)])
        self.c.run("treatment", "y", "p2", checks=[post("command-succeeds", self.CMD, True),
                                                   post("command-succeeds", self.CMD, True)])
        out = self.c.tally(self.CHECK_BARS, voids=True)
        reading = f"indeterminate (check:command-succeeds:{self.CMD})"
        self.assertEqual(out.stdout, f"treatment\ty\tp1\t{reading}\ntreatment\ty\tp2\t{reading}\n")


class PlanCBars(unittest.TestCase):
    """The ``campaign`` margin, ``abs`` and ``median-le`` kinds."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def cell(self, bars: list[str], t: int, c: int | None) -> str:
        self.c.many("treatment", "d", t)
        if c is not None:
            self.c.many("control", "d", c)
        out = self.c.tally(bars)
        self.assertEqual(out.returncode, 0, out.stderr)
        return verdicts(out.stdout)["d"]

    def test_campaign_margin_one_passes_at_control_minus_one(self) -> None:
        self.assertEqual(self.cell(["d\tcampaign\tfinal\t1"], 8, 9), "pass")

    def test_campaign_margin_one_is_inconclusive_at_control_minus_two(self) -> None:
        self.assertEqual(self.cell(["d\tcampaign\tfinal\t1"], 7, 9), "inconclusive")

    def test_abs_passes_at_its_threshold_whatever_control_reads(self) -> None:
        self.assertEqual(self.cell(["d\tabs\tfinal\t8"], 8, 10), "pass")

    def test_abs_one_short_is_inconclusive(self) -> None:
        self.assertEqual(self.cell(["d\tabs\tfinal\t8"], 7, 0), "inconclusive")

    def test_abs_two_short_fails(self) -> None:
        self.assertEqual(self.cell(["d\tabs\tfinal\t8"], 6, 0), "fail")

    def test_abs_needs_no_control_arm(self) -> None:
        self.assertEqual(self.cell(["d\tabs\tfinal\t8"], 8, None), "pass")

    def questions(self, arm: str, counts: list[int]) -> None:
        for i, q in enumerate(counts, 1):
            self.c.run(arm, "m", f"p{i}", questions=q)

    def test_median_le_passes_at_equal_medians(self) -> None:
        self.questions("treatment", [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
        self.questions("control", [10, 9, 8, 7, 6, 5, 4, 3, 2, 1])
        out = self.c.tally(["m\tmedian-le\tquestions\t-"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(out.stdout, "m\tquestions\ttreatment 5.5/10\tcontrol 5.5/10\tbar 5.5\tpass\n")

    def test_median_le_fails_when_treatment_is_higher(self) -> None:
        # The lower middle value would tie control at 2; the mean of the two is 2.5.
        self.questions("treatment", [1, 1, 1, 1, 2, 3, 9, 9, 9, 9])
        self.questions("control", [1, 1, 1, 1, 2, 2, 9, 9, 9, 9])
        out = self.c.tally(["m\tmedian-le\tquestions\t-"])
        self.assertEqual(out.stdout, "m\tquestions\ttreatment 2.5/10\tcontrol 2/10\tbar 2\tfail\n")

    def test_malformed_plan_c_rows_are_refused(self) -> None:
        self.c.run("treatment", "s", "p1")
        for row in ("s\tmedian-le\tfinal\t-", "s\tabs\tquestions\t8", "s\tabs\tfinal\t-", "s\tcampaign\tfinal\tx",
                    "s\tnew\tcriterion:4/3\t-", "s\tnew\tcriterion:0/3\t-", "s\tnew\tcheck:verb\t-",
                    "s\tnew\tcheck::x\t-", "s\tmedian-le\tquestions\t3", "s\tcampaign\tquestions\t-"):
            out = self.c.tally([row])
            self.assertNotEqual(out.returncode, 0, row)
            self.assertIn("malformed bars row", out.stderr, row)


class PlanCScenario(unittest.TestCase):
    """One scenario read three ways from one set of runs, with one cohort per manifest row."""

    BARS: ClassVar[list[str]] = ["q\tabs\tcriterion:1/3\t8", "q\tabs\tcriterion:2/3\t8", "q\tmedian-le\tquestions\t-"]
    GAP = "inconclusive (short: treatment indeterminate 1)"

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.c = Campaign(Path(self.tmp.name))

    def tearDown(self) -> None:
        self.tmp.cleanup()

    def fill(self, arm: str, c1: int, c2: int, qs: list[int], start: int = 1) -> None:
        for i, q in enumerate(qs):
            criteria = ["pass" if i < c1 else "fail", "pass" if i < c2 else "fail", "pass"]
            self.c.run(arm, "q", f"p{start + i}", criteria=criteria, questions=q)

    def broken_first(self, **kw: object) -> None:
        """Treatment p1 as given, p2 to p10 passing both criteria, and a full control arm."""
        self.c.run("treatment", "q", "p1", **kw)  # type: ignore[arg-type]
        self.fill("treatment", 9, 9, [1, 1, 1, 1, 5, 5, 5, 5, 5], start=2)
        self.fill("control", 3, 2, [3] * 10)

    def lines(self, out: subprocess.CompletedProcess[str]) -> list[list[str]]:
        return [line.split("\t") for line in out.stdout.splitlines()]

    def test_three_bars_rows_print_three_lines(self) -> None:
        self.fill("treatment", 9, 7, [1] * 10)
        self.fill("control", 3, 2, [3] * 10)
        out = self.c.tally(self.BARS)
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(out.stdout, "q\tcriterion:1/3\ttreatment 9/10\tcontrol 3/10\tbar 8\tpass\n"
                                     "q\tcriterion:2/3\ttreatment 7/10\tcontrol 2/10\tbar 8\tinconclusive\n"
                                     "q\tquestions\ttreatment 1/10\tcontrol 3/10\tbar 3\tpass\n")

    def test_a_wrong_length_criteria_list_is_listed_once_and_gaps_every_row(self) -> None:
        self.broken_first(criteria=["pass", "pass"], questions=9)
        out = self.c.tally(self.BARS, voids=True)
        self.assertEqual(out.stdout, "treatment\tq\tp1\tindeterminate (criterion:1/3, criterion:2/3)\n")
        out = self.c.tally(self.BARS)
        self.assertNotEqual(out.returncode, 0)
        self.assertEqual(out.stderr.count("treatment q p1: indeterminate with no re-run listed"), 1)
        lines = self.lines(out)
        self.assertEqual([f[1] for f in lines], ["criterion:1/3", "criterion:2/3", "questions"])
        for f in lines:
            self.assertTrue(f[2].endswith("/9"), f)
            self.assertEqual(f[-1], self.GAP)

    def test_an_indeterminate_replacement_is_read_by_every_row(self) -> None:
        self.broken_first(criteria=["pass", "pass"], questions=9)
        self.c.run("treatment", "q", "r1", manifest=False, criteria=["fail", "fail", "pass"], questions=0)
        out = self.c.tally(self.BARS, ["treatment\tq\tp1\tr1\tindeterminate"])
        self.assertEqual(out.returncode, 0, out.stderr)
        # Read from p1, the questions median would be 5 (9 among the values); from r1 it is 3.
        self.assertEqual([f[2] for f in self.lines(out)], ["treatment 9/10", "treatment 9/10", "treatment 3/10"])
        out = self.c.tally(self.BARS, ["treatment\tq\tp1\tr1\tindeterminate"], voids=True)
        self.assertEqual(out.stdout, "")

    def test_a_run_without_a_trajectory_is_handled_through_its_questions_row(self) -> None:
        self.broken_first(criteria=["fail", "fail", "pass"], questions=None)
        out = self.c.tally(self.BARS, voids=True)
        self.assertEqual(out.stdout, "treatment\tq\tp1\tindeterminate (questions)\n")
        out = self.c.tally(self.BARS)
        self.assertNotEqual(out.returncode, 0)
        self.assertEqual([f[-1] for f in self.lines(out)], [self.GAP] * 3)
        self.c.run("treatment", "q", "r1", manifest=False, criteria=["pass", "pass", "pass"], questions=0)
        out = self.c.tally(self.BARS, ["treatment\tq\tp1\tr1\tindeterminate"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual([f[2] for f in self.lines(out)], ["treatment 10/10", "treatment 10/10", "treatment 3/10"])

    def test_a_twice_indeterminate_run_counts_for_no_reading(self) -> None:
        # Indeterminate twice is today's indeterminate final reading for every
        # row: r1 counts as not passing on each pass reading, whatever that
        # reading's own value, and adds no question count, so the questions
        # cell is short.
        ledger = ["treatment\tq\tp1\tr1\tindeterminate"]
        self.broken_first(criteria=["fail", "fail", "pass"], questions=None)
        # No trajectory, but criterion 1 passes: that pass must not count.
        self.c.run("treatment", "q", "r1", manifest=False, criteria=["pass", "fail", "pass"], questions=None)
        out = self.c.tally(self.BARS, ledger)
        self.assertEqual(out.returncode, 1, out.stderr)
        self.assertIn("treatment q r1: no question count after its re-run", out.stderr)
        lines = self.lines(out)
        self.assertEqual([f[2] for f in lines], ["treatment 9/10", "treatment 9/10", "treatment 5/9"])
        self.assertEqual(lines[2][-1], "inconclusive (short: treatment unread 1)")

    def test_a_twice_indeterminate_run_adds_no_question_count(self) -> None:
        # A criteria list of another length, with a trajectory: its count of 0
        # must not reach the questions cell (counted, the median would be 3).
        self.broken_first(criteria=["pass", "pass"], questions=9)
        self.c.run("treatment", "q", "r1", manifest=False, criteria=["pass", "pass"], questions=0)
        out = self.c.tally(self.BARS, ["treatment\tq\tp1\tr1\tindeterminate"])
        self.assertEqual(out.returncode, 1, out.stderr)
        self.assertIn("treatment q r1: no question count after its re-run", out.stderr)
        lines = self.lines(out)
        self.assertEqual([f[2] for f in lines], ["treatment 9/10", "treatment 9/10", "treatment 5/9"])
        self.assertEqual(lines[2][-1], "inconclusive (short: treatment unread 1)")

    def test_a_replacement_for_such_a_row_needs_the_indeterminate_reason(self) -> None:
        self.broken_first(criteria=["pass", "pass", "pass"], questions=None)
        self.c.run("treatment", "q", "r1", manifest=False, questions=0)
        out = self.c.tally(self.BARS, ["treatment\tq\tp1\tr1\tgrader-void"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("does not match the run's record (indeterminate)", out.stderr)
        self.assertIn("treatment\tq\tp1\tr1\tgrader-void", out.stderr)

    def test_a_cell_of_nine_is_short_and_its_rows_inconclusive(self) -> None:
        self.fill("treatment", 9, 9, [1] * 9)
        self.fill("control", 0, 0, [5] * 10)
        out = self.c.tally(self.BARS)
        self.assertEqual([f[-1] for f in self.lines(out)], ["inconclusive (short: treatment 9)"] * 3)

    def test_a_control_p6_row_is_read_as_control(self) -> None:
        self.c.many("treatment", "d", 8)
        self.c.many("control-p6", "d", 9)
        out = self.c.tally(["d\tcampaign\tfinal\t1"])
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(out.stdout, "d\tfinal\ttreatment 8/10\tcontrol 9/10\tbar 8\tpass\n")

    def test_a_scenario_on_both_control_p6_and_control_p7_is_refused(self) -> None:
        self.c.many("treatment", "d", 8)
        self.c.many("control-p6", "d", 4, n=5)
        self.c.many("control-p7", "d", 4, n=5, start=6)
        for voids in (False, True):
            out = self.c.tally(["d\tcampaign\tfinal\t-"], voids=voids)
            self.assertNotEqual(out.returncode, 0)
            self.assertIn("scenario d", out.stderr)
            self.assertIn("control-p6, control-p7", out.stderr)
            self.assertEqual(out.stdout, "")

    def test_two_bars_rows_with_one_scenario_and_reading_are_refused(self) -> None:
        self.fill("treatment", 9, 9, [1] * 10)
        out = self.c.tally(["q\tabs\tcriterion:1/3\t8", "q\tcampaign\tcriterion:1/3\t-"])
        self.assertNotEqual(out.returncode, 0)
        self.assertIn("bars row repeated", out.stderr)
        self.assertEqual(out.stdout, "")


class PlanBGolden(unittest.TestCase):
    """The README's recipe over the committed Plan B archives still prints ``b-runs/tally.txt``."""

    def test_the_committed_plan_b_archives_still_tally_to_tally_txt(self) -> None:
        evidence = TALLY.parent
        with tempfile.TemporaryDirectory() as tmp:
            runs = [run for arm in ("control", "treatment") for run in sorted((evidence / "b-runs" / arm).glob("sdd-*"))]
            self.assertEqual(len(runs), 41)
            for run in runs:
                (Path(tmp) / run.name).symlink_to(run)
            env = {k: v for k, v in os.environ.items() if k != "USABILITY_TALLY_DIR"}
            env["USABILITY_TALLY_RESULTS"] = tmp
            for extra, want in (([], (evidence / "b-runs" / "tally.txt").read_text()), (["--voids"], "")):
                out = subprocess.run([sys.executable, str(TALLY), "manifest-b.tsv", "bars-b.tsv", *extra],
                                     cwd=evidence, env=env, capture_output=True, text=True, check=False)
                self.assertEqual(out.returncode, 0, out.stderr)
                self.assertEqual(out.stdout, want)


if __name__ == "__main__":
    unittest.main()
