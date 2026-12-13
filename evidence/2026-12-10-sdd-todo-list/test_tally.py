"""Tests for the SDD todo-list campaign tally."""

import json
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).parent))

import tally

TODO_ARGS = ['bun run "/x/src/cli/check-todo-sequence.ts" --home "/h"']


def check(args: list[str], passed: bool, detail: str | None = None) -> dict[str, Any]:
    """Build a post-phase check record in the verdict.json shape."""
    return {"check": "command-succeeds", "args": args, "negated": False, "passed": passed, "detail": detail, "phase": "post"}


class TallyTest(unittest.TestCase):
    """Builds ``<tmp>/evidence/<slug>/logs`` and ``<tmp>/results/<run>/verdict.json``."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.ev = self.root / "evidence" / "slug"
        (self.ev / "logs").mkdir(parents=True)

    def add(
        self, name: str, run: str | None, checks: list[dict[str, Any]] | None, final: str = "pass", post: str | None = "abc clean=yes"
    ) -> None:
        """Write a log and, when ``checks`` is not None, its verdict.

        ``post`` is the text after ``post-pin: ``; None omits the line.
        """
        lines = ["root: /r", "pin: abc"]
        if run is not None:
            lines.append(f"run-id: {run}")
        if post is not None:
            lines.append(f"post-pin: {post}")
        (self.ev / "logs" / f"{name}.log").write_text("\n".join(lines) + "\n")
        if run is not None and checks is not None:
            out = self.root / "results" / run
            out.mkdir(parents=True)
            (out / "verdict.json").write_text(json.dumps({"schema": 1, "final": final, "checks": checks}))

    def run_tally(self) -> list[str]:
        return tally.report(self.ev)

    def test_pass_run(self) -> None:
        self.add("treatment-1", "r1", [check(["git status"], True), check(TODO_ARGS, True)])
        out = self.run_tally()
        self.assertEqual(out[0], "arm=treatment runs=1 void=0 pass=1 fail=0")
        self.assertEqual(out[1], "run=r1 final=pass todo=pass reason=-")

    def test_fail_run_reason(self) -> None:
        detail = (
            "exit non-zero: todo-sequence: task 3: no in-progress update between start and done\n"
            "todo-sequence: task 4: other"
        )
        self.add("treatment-1", "r1", [check(TODO_ARGS, False, detail)], final="fail")
        out = self.run_tally()
        self.assertEqual(out[0], "arm=treatment runs=1 void=0 pass=0 fail=1")
        self.assertEqual(
            out[1], "run=r1 final=fail todo=fail reason=task 3: no in-progress update between start and done"
        )

    def test_fail_without_reason(self) -> None:
        self.add("treatment-1", "r1", [check(TODO_ARGS, False, "exit non-zero: boom")])
        self.assertTrue(self.run_tally()[1].endswith("todo=fail reason=-"))

    def test_void_run(self) -> None:
        self.add("treatment-1", "r1", [], final="indeterminate")
        out = self.run_tally()
        self.assertEqual(out[0], "arm=treatment runs=1 void=1 pass=0 fail=0")
        self.assertEqual(out[1], "run=r1 final=indeterminate todo=missing reason=-")

    def test_missing_check(self) -> None:
        self.add("treatment-1", "r1", [check(["git status"], True)])
        out = self.run_tally()
        self.assertEqual(out[0], "arm=treatment runs=1 void=0 pass=0 fail=1")
        self.assertEqual(out[1], "run=r1 final=pass todo=missing reason=-")

    def test_missing_verdict(self) -> None:
        self.add("control-1", "r1", None)
        self.add("control-2", None, None)
        out = self.run_tally()
        self.assertEqual(out[0], "arm=control runs=2 void=2 pass=0 fail=0")
        self.assertEqual(out[1], "run=r1 final=missing todo=missing reason=-")
        self.assertEqual(out[2], "run=- final=missing todo=missing reason=-")

    def _assert_corrupt_verdict(self) -> None:
        out = self.run_tally()
        self.assertEqual(out[0], "arm=control runs=1 void=1 pass=0 fail=0")
        self.assertEqual(out[1], "run=r1 final=missing todo=missing reason=corrupt verdict.json")

    def test_corrupt_verdict_is_void(self) -> None:
        self.add("control-1", "r1", [])
        (self.root / "results" / "r1" / "verdict.json").write_text('{"final": "pa')
        self._assert_corrupt_verdict()

    def test_non_object_verdict_is_void(self) -> None:
        self.add("control-1", "r1", [])
        (self.root / "results" / "r1" / "verdict.json").write_text("[]")
        self._assert_corrupt_verdict()

    def test_unreadable_verdict_is_void(self) -> None:
        self.add("control-1", "r1", None)
        (self.root / "results" / "r1" / "verdict.json").mkdir(parents=True)
        self._assert_corrupt_verdict()

    def test_post_pin_drift(self) -> None:
        self.add("treatment-1", "r1", [check(TODO_ARGS, True)], post="def1234567 clean=yes")
        out = self.run_tally()
        self.assertEqual(out[0], "arm=treatment runs=1 void=1 pass=0 fail=0")
        self.assertEqual(out[1], "run=r1 final=pass todo=pass reason=drift: post-pin def1234 != pin abc")

    def test_post_pin_dirty(self) -> None:
        self.add("treatment-1", "r1", [check(TODO_ARGS, False)], final="fail", post="abc clean=no")
        out = self.run_tally()
        self.assertEqual(out[0], "arm=treatment runs=1 void=1 pass=0 fail=0")
        self.assertEqual(out[1], "run=r1 final=fail todo=fail reason=drift: dirty")

    def test_post_pin_unreadable(self) -> None:
        self.add("treatment-1", "r1", [check(TODO_ARGS, True)], post="unreadable clean=no")
        out = self.run_tally()
        self.assertTrue(out[0].startswith("arm=treatment runs=1 void=1"))
        self.assertEqual(out[1], "run=r1 final=pass todo=pass reason=drift: unreadable")

    def test_no_post_pin(self) -> None:
        self.add("treatment-1", "r1", [check(TODO_ARGS, True)], post=None)
        out = self.run_tally()
        self.assertEqual(out[0], "arm=treatment runs=1 void=1 pass=0 fail=0")
        self.assertEqual(out[1], "run=r1 final=pass todo=pass reason=drift: no post-pin")

    def test_pre_checks_alone_are_void(self) -> None:
        pre = check(["x"], True)
        pre["phase"] = "pre"
        self.add("control-1", "r1", [pre])
        self.assertTrue(self.run_tally()[0].startswith("arm=control runs=1 void=1"))

    def test_arm_order_and_index_order(self) -> None:
        self.add("treatment-2", "t2", [check(TODO_ARGS, True)])
        self.add("other-1", "o1", [check(TODO_ARGS, True)])
        self.add("treatment-10", "t10", [check(TODO_ARGS, True)])
        self.add("control-1", "c1", [check(TODO_ARGS, True)])
        out = self.run_tally()
        arms = [x.split()[0] for x in out if x.startswith("arm=")]
        self.assertEqual(arms, ["arm=control", "arm=treatment", "arm=other"])
        runs = [x.split()[0] for x in out if x.startswith("run=")]
        self.assertEqual(runs, ["run=c1", "run=t2", "run=t10", "run=o1"])


if __name__ == "__main__":
    unittest.main()
