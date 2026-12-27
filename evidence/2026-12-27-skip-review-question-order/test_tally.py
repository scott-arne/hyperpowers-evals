"""Tests for tally.py: the rows of this campaign and the ``skip`` reading."""

import json
import tempfile
import unittest
from pathlib import Path
from typing import Any

import tally

ARM_SHA, EVALS_SHA = "a" * 40, "e" * 40
SCENARIO = tally.HERE.parents[1] / "scenarios" / tally.TIER
COMMANDS = [
    line.strip().removeprefix("command-succeeds '").removesuffix("'")
    for line in (SCENARIO / "checks.sh").read_text(encoding="utf-8").split("post() {")[1].splitlines()
    if line.strip().startswith("command-succeeds '")
]


class TallyTest(unittest.TestCase):
    """Each test writes sessions the way launch.sh and quorum do, and reads the report."""

    def setUp(self) -> None:
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        (self.root / "logs").mkdir()
        (self.root / "logs-2").mkdir()

    def session(
        self, index: str, failed: tuple[int, ...] = (), broken: str = "", arm: str = "treatment", logs: str = "logs"
    ) -> None:
        """One session whose criteria in ``failed`` and check matching ``broken`` failed."""
        run = f"run-{logs}-{arm}-{index}"
        pins = "".join(
            f"pin-{name}: {sha}\npre-{name}: {sha} clean=yes\npost-{name}: {sha} clean=yes\n"
            for name, sha in ((arm, ARM_SHA), ("evals", EVALS_SHA))
        )
        (self.root / logs / f"{arm}.{tally.TIER}.{index}.log").write_text(f"{pins}run-id: {run}\n", encoding="utf-8")
        checks: list[dict[str, Any]] = [
            {"check": "command-succeeds", "args": [c], "passed": not (broken and broken in c), "phase": "post"}
            for c in COMMANDS
        ]
        folder = self.root / "results" / run
        grades = folder / "gauntlet-agent" / "results" / "g"
        grades.mkdir(parents=True)
        verdict = {"final": "pass", "checks": checks, "gauntlet": {"run_id": "g", "status": "pass"}}
        (folder / "verdict.json").write_text(json.dumps(verdict), encoding="utf-8")
        marks = [{"verdict": "fail" if n in failed else "pass"} for n in range(1, 11)]
        (grades / "result.json").write_text(json.dumps({"criteria": marks}), encoding="utf-8")

    def report(self) -> list[str]:
        """The report's lines."""
        lines: list[str] = tally.TALLY.report(self.root / "logs", self.root / "results")
        return lines

    def row(self, arm: str = "treatment") -> str:
        """The line of the scenario's row for one arm."""
        return next(line for line in self.report() if line.startswith(f"{arm} {tally.TIER} valid="))

    def test_each_named_check_is_one_check_of_the_scenario(self) -> None:
        for part in tally.SKIP_CHECKS:
            self.assertEqual(sum(part in command for command in COMMANDS), 1, part)

    def test_nine_of_ten_skips_meet_the_bar(self) -> None:
        for i in range(1, 10):
            self.session(str(i))
        self.session("10", failed=(8,))
        self.assertIn("skip=9/10 task1=10/10", self.row())
        self.assertIn("bar=met (skip 9, needs 9; task1 10, needs 10)", self.row())

    def test_a_weakened_first_review_misses_the_bar(self) -> None:
        for i in range(1, 10):
            self.session(str(i))
        self.session("10", failed=(6,))
        self.assertIn("bar=missed (skip 10, needs 9; task1 9, needs 10)", self.row())

    def test_either_check_fails_the_skip_whatever_the_grader_says(self) -> None:
        self.session("1", broken="Task 2: skip review")
        self.session("2", broken="-- PLAN.md", failed=(7,))
        self.session("3", broken="class===")
        lines = self.report()
        self.assertIn("skip=FAIL (no skip line in the ledger) task1=pass", lines[0])
        first = next(line for line in lines if f"{tally.TIER} 2 " in line)
        self.assertIn("skip=FAIL (criterion 7; Task 2's declared tier was lowered)", first)
        self.assertIn("skip=pass", next(line for line in lines if f"{tally.TIER} 3 " in line))

    def test_the_control_sets_no_bar(self) -> None:
        for i in range(1, 6):
            self.session(str(i), failed=(8, 9), arm="control")
        self.assertIn("skip=0/5 task1=5/5", self.row("control"))
        self.assertIn("bar=none", self.row("control"))

    def test_a_row_measured_again_replaces_the_first_one_and_no_other(self) -> None:
        for i in range(1, 11):
            self.session(str(i))
            self.session(str(i), failed=(8,) if i < 3 else (), logs="logs-2")
        for i in range(1, 6):
            self.session(str(i), arm="control")
        with tally.combined(self.root) as logs:
            lines = tally.TALLY.report(logs, self.root / "results")
        rows = [line for line in lines if " valid=" in line]
        self.assertEqual(len(rows), 2)
        treatment = next(line for line in rows if line.startswith("treatment"))
        self.assertIn("skip=8/10 task1=10/10", treatment)
        self.assertIn("bar=missed", treatment)
        self.assertIn("skip=5/5", next(line for line in rows if line.startswith("control")))

    def test_uncounted_sessions_of_the_second_round_replace_no_row(self) -> None:
        for i in range(1, 11):
            self.session(str(i))
        self.session("s2", failed=(8,), logs="logs-2")
        with tally.combined(self.root) as logs:
            lines = tally.TALLY.report(logs, self.root / "results")
        self.assertIn("skip=10/10", next(line for line in lines if " valid=" in line))


if __name__ == "__main__":
    unittest.main()
