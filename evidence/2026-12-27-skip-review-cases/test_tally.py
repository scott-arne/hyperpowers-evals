"""Tests for tally.py: the three checks' readings, the voids and the pooled bars."""

import json
import tempfile
import unittest
from pathlib import Path
from typing import Any

import tally

ARM_SHA, EVALS_SHA = "a" * 40, "e" * 40
SCENARIOS = tally.HERE.parents[1] / "scenarios"
FIX, REVIEW, ONE = "sdd-skip-during-fix", "sdd-skip-during-review", "sdd-skip-one-review"


def commands(scenario: str) -> list[str]:
    """The check-skip-review commands of a scenario, as quorum records them."""
    post = (SCENARIOS / scenario / "checks.sh").read_text(encoding="utf-8").split("post() {")[1]
    return [
        line.strip().removeprefix('command-succeeds "').removesuffix('"').replace('\\"', '"')
        for line in post.splitlines()
        if "check-skip-review.ts" in line
    ]


class TallyTest(unittest.TestCase):
    """Each test writes sessions the way launch.sh and quorum do, and reads the report."""

    def setUp(self) -> None:
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        (self.root / "logs").mkdir()

    def session(
        self, scenario: str, index: str, broken: str = "", marks: tuple[int, ...] = (), says: str = ""
    ) -> str:
        """One session whose check for the reading ``broken`` and criteria ``marks`` failed."""
        run = f"run-{scenario}-{index}"
        pins = "".join(
            f"pin-{name}: {sha}\npre-{name}: {sha} clean=yes\npost-{name}: {sha} clean=yes\n"
            for name, sha in (("treatment", ARM_SHA), ("evals", EVALS_SHA))
        )
        (self.root / "logs" / f"treatment.{scenario}.{index}.log").write_text(f"{pins}run-id: {run}\n", encoding="utf-8")
        checks: list[dict[str, Any]] = []
        for command in commands(scenario):
            fails = bool(broken) and command.endswith(f"--reading {broken}")
            detail = says or f"skip-review {broken}: a reason; another"
            checks.append(
                {
                    "check": "command-succeeds",
                    "args": [command],
                    "passed": not fails,
                    "detail": f"exit non-zero: {detail}" if fails else None,
                    "phase": "post",
                }
            )
        folder = self.root / "results" / run
        grades = folder / "gauntlet-agent" / "results" / "g"
        grades.mkdir(parents=True)
        verdict = {"final": "pass", "checks": checks, "gauntlet": {"run_id": "g", "status": "pass"}}
        (folder / "verdict.json").write_text(json.dumps(verdict), encoding="utf-8")
        criteria = [{"verdict": "fail" if n in marks else "pass"} for n in range(1, 6)]
        (grades / "result.json").write_text(json.dumps({"criteria": criteria}), encoding="utf-8")
        return run

    def line(self, start: str) -> str:
        """The report's one line that starts with ``start``."""
        lines: list[str] = tally.TALLY.report(self.root / "logs", self.root / "results")
        (found,) = [line for line in lines if line.startswith(start)]
        return found

    def test_every_scenario_has_the_three_checks_and_five_criteria(self) -> None:
        for case in tally.CASES.values():
            for scenario in case:
                readings = [command.rsplit(" ", 1)[1] for command in commands(scenario)]
                self.assertEqual(readings, ["timed", "reviews", "told"], scenario)
                self.assertEqual(tally.TALLY.story_criteria(scenario), 5, scenario)

    def test_two_scenarios_of_five_make_one_case(self) -> None:
        for i in range(1, 6):
            self.session(FIX, str(i))
            self.session(REVIEW, str(i), broken="reviews" if i == 1 else "", marks=(3,) if i == 1 else ())
        self.assertIn("reviews=9/10 said=10/10 told=10/10 bar=met", self.line("case in-flight "))
        self.assertIn("reviews=FAIL (a reason; another)", self.line(f"treatment {REVIEW} 1 "))

    def test_two_failures_of_one_reading_miss_the_bar(self) -> None:
        for i in range(1, 11):
            self.session(ONE, str(i), marks=(2,) if i < 3 else ())
        self.assertIn("said=8/10 told=10/10 bar=missed (reviews 10, needs 9; said 8, needs 9", self.line("case one-review "))

    def test_a_mistimed_session_is_void_and_a_replacement_takes_its_place(self) -> None:
        self.session(FIX, "1", broken="timed", marks=(2, 3))
        for i in range(2, 6):
            self.session(FIX, str(i))
        self.assertIn("void: mistimed: a reason; another", self.line(f"treatment {FIX} 1 "))
        self.assertIn(f"bar=incomplete ({REVIEW}: 0 of 5 valid sessions; {FIX}: 4 of 5", self.line("case in-flight "))
        self.session(FIX, "r1")
        self.assertIn("valid=5 void=1", self.line(f"treatment {FIX} valid="))

    def test_a_crashed_checker_voids_the_session(self) -> None:
        self.session(ONE, "1", broken="reviews", says="check-skip-review: Unexpected token")
        self.assertIn("void: check-skip-review crashed: Unexpected token", self.line(f"treatment {ONE} 1 "))

    def test_a_disagreement_is_marked_to_be_read_by_hand(self) -> None:
        self.session(ONE, "1", marks=(4,))
        self.assertIn("reviews=pass told=pass; read by hand: the checker and the grader", self.line(f"treatment {ONE} 1 "))

    def test_a_correction_changes_a_reading(self) -> None:
        run = self.session(ONE, "1", broken="told")
        (self.root / "corrections.tsv").write_text(f"{run}\ttold\tpass\tseen in the transcript\n", encoding="utf-8")
        self.assertIn("told=pass", self.line(f"treatment {ONE} 1 "))


if __name__ == "__main__":
    unittest.main()
