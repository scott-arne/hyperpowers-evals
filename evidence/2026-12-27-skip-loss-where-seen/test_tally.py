"""Tests for tally.py: a void whose agent never started counts toward nothing."""

import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path

import tally

ARM_SHA, EVALS_SHA = "a" * 40, "e" * 40
SCENARIO = "sdd-skip-during-review"


class NoAgentVoidTest(unittest.TestCase):
    """Each test writes void sessions the way launch.sh and quorum do, and reads the report."""

    def setUp(self) -> None:
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.campaign = self.root / "evidence" / "campaign"
        (self.campaign / "logs").mkdir(parents=True)
        self.results = self.root / "results"

    def void(self, index: str, *, agent_ran: bool) -> None:
        """A session whose grader lost the network, with or without a session log of the agent."""
        run = f"{SCENARIO}-claude-auto-{index}"
        pins = "".join(
            f"pin-{name}: {sha}\npre-{name}: {sha} clean=yes\npost-{name}: {sha} clean=yes\n"
            for name, sha in (("treatment", ARM_SHA), ("evals", EVALS_SHA))
        )
        log = self.campaign / "logs" / f"treatment.{SCENARIO}.{index}.log"
        log.write_text(f"{pins}run-id: {run}\n", encoding="utf-8")
        record = self.results / run
        record.mkdir(parents=True)
        gauntlet = {
            "run_id": None,
            "status": "investigate",
            "reasoning": "getaddrinfo ENOTFOUND",
        }
        verdict = {"final": "indeterminate", "checks": [], "gauntlet": gauntlet}
        (record / "verdict.json").write_text(json.dumps(verdict), encoding="utf-8")
        projects = (
            self.results / "workspaces" / run / "home" / ".claude" / "projects" / "p"
        )
        projects.mkdir(parents=True)
        if agent_ran:
            (projects / "s.jsonl").write_text(
                '{"type": "assistant"}\n', encoding="utf-8"
            )

    def report(self) -> list[str]:
        """The report's lines, read from the scratch campaign."""
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            tally.read(self.campaign, ["--results", str(self.results)])
        return out.getvalue().splitlines()

    def row(self) -> str:
        """The line of the case the scenario belongs to."""
        return next(
            line for line in self.report() if line.startswith("case in-flight ")
        )

    def test_voids_whose_agent_never_started_leave_the_row_waiting(self) -> None:
        for i in range(1, 5):
            self.void(str(i), agent_ran=False)
        self.assertIn(f"{SCENARIO}: 0 of 5 valid sessions", self.row())

    def test_a_void_whose_agent_never_started_says_so(self) -> None:
        self.void("1", agent_ran=False)
        line = next(
            line
            for line in self.report()
            if line.startswith(f"treatment {SCENARIO} 1 ")
        )
        self.assertIn(tally.NO_AGENT, line)

    def test_voids_whose_agent_ran_still_use_up_the_replacements(self) -> None:
        for i in range(1, 5):
            self.void(str(i), agent_ran=True)
        self.assertIn(f"{SCENARIO}: replacements over the limit of 3", self.row())


if __name__ == "__main__":
    unittest.main()
