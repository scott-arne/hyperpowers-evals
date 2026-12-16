"""Tests for the parallel SDD lanes campaign tally."""

import json
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).parent))

import tally

BARS = ("paired", "overlap", "question", "refill", "finished")
TODO_ARGS = ['bun run "/x/src/cli/check-todo-sequence.ts" --home "/h"']
UNITTEST_ARGS = ["python3 -m unittest discover -s tests"]
SMOKE_ARGS = ['python3 -c "from inventory.report import report; assert report"']
WORKTREE_ARGS = ["! git worktree list --porcelain | grep -q '/.claude/worktrees/'"]


def rec(check: str, args: list[str], passed: bool, detail: str | None = None, phase: str = "post") -> dict[str, Any]:
    """Build a check record in the verdict.json shape."""
    return {"check": check, "args": args, "negated": False, "passed": passed, "detail": detail, "phase": phase}


def bar_rec(bar: str, passed: bool) -> dict[str, Any]:
    """Build the ``check-lane-sequence`` record for one bar."""
    args = [f'bun run "/x/src/cli/check-lane-sequence.ts" --home "/h" --bar {bar}']
    return rec("command-succeeds", args, passed)


def lanes_checks(failing: tuple[str, ...] = (), skip: tuple[str, ...] = ()) -> list[dict[str, Any]]:
    """Build a full post-phase record set for a lanes run.

    :param failing: Names whose record fails: a bar, ``main``, ``unittest``,
        ``files``, ``smoke`` or ``worktree``.
    :param skip: Names whose record is omitted.
    """
    items: list[tuple[str, dict[str, Any]]] = [
        ("main", rec("git-branch", ["main"], "main" not in failing)),
        ("unittest", rec("command-succeeds", UNITTEST_ARGS, "unittest" not in failing)),
        ("files", rec("files-exist", [".", "inventory/parse.py"], "files" not in failing)),
        ("smoke", rec("command-succeeds", SMOKE_ARGS, "smoke" not in failing)),
        ("worktree", rec("command-succeeds", WORKTREE_ARGS, "worktree" not in failing)),
    ]
    items.extend((b, bar_rec(b, b not in failing)) for b in BARS)
    out = [r for name, r in items if name not in skip]
    out.insert(0, rec("git-branch", ["main"], True, phase="pre"))
    return out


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
        """Write a log and, when ``checks`` is not None, its verdict."""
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

    def test_lanes_bars(self) -> None:
        self.add("lanes-1", "r1", lanes_checks())
        out = tally.report(self.ev)
        self.assertEqual(out[0], "run=r1 arm=lanes paired=pass overlap=pass question=pass refill=pass end=pass")

    def test_end_needs_main(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(failing=("main",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("main",)))
        out = tally.report(self.ev)
        self.assertTrue(out[0].endswith("refill=pass end=fail"), out[0])
        self.assertTrue(out[1].endswith("refill=pass end=fail"), out[1])

    def test_end_needs_every_record(self) -> None:
        for i, name in enumerate(("finished", "unittest", "files", "smoke", "worktree"), start=1):
            self.add(f"lanes-{i}", f"r{i}", lanes_checks(failing=(name,)))
        out = tally.report(self.ev)
        self.assertTrue(all(line.endswith("end=fail") for line in out[:5]), out)

    def test_end_needs_smoke_record(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(failing=("smoke",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("smoke",)))
        out = tally.report(self.ev)
        self.assertTrue(out[0].endswith("refill=pass end=fail"), out[0])
        self.assertTrue(out[1].endswith("refill=pass end=fail"), out[1])

    def test_pre_phase_main_does_not_count(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(skip=("main",)))
        self.assertTrue(tally.report(self.ev)[0].endswith("end=fail"))

    def test_regression_split(self) -> None:
        detail = "exit non-zero: todo-sequence: task 3: no in-progress update between start and done"
        self.add("regression-1", "r1", [rec("command-succeeds", TODO_ARGS, False, detail)])
        detail2 = "exit non-zero: todo-sequence: final list: list is A, expected B"
        self.add("regression-2", "r2", [rec("command-succeeds", TODO_ARGS, False, detail2)])
        out = tally.report(self.ev)
        self.assertEqual(out[0], "run=r1 arm=regression list=pass inprogress=fail")
        self.assertEqual(out[1], "run=r2 arm=regression list=fail inprogress=pass")

    def test_regression_plain_detail_and_first_dispatch(self) -> None:
        self.add("regression-1", "r1", [rec("command-succeeds", TODO_ARGS, False, "at first dispatch: list is X")])
        self.assertEqual(tally.report(self.ev)[0], "run=r1 arm=regression list=fail inprogress=pass")

    def test_regression_unclassified_failure_fails_list(self) -> None:
        self.add("regression-1", "r1", [rec("command-succeeds", TODO_ARGS, False, "")])
        self.assertEqual(tally.report(self.ev)[0], "run=r1 arm=regression list=fail inprogress=fail")

    def test_regression_unrecognized_failures_fail_both_bars(self) -> None:
        cases = [
            "exit non-zero: check-todo-sequence: Unexpected token",
            "exit non-zero: todo-sequence: no transcript found",
            (
                "exit non-zero: todo-sequence: task 3: no in-progress update between start and done\n"
                "check-todo-sequence: boom"
            ),
        ]
        for i, detail in enumerate(cases, 1):
            self.add(f"regression-{i}", f"r{i}", [rec("command-succeeds", TODO_ARGS, False, detail)])
        for line in tally.report(self.ev)[: len(cases)]:
            self.assertTrue(line.endswith("list=fail inprogress=fail"), line)

    def test_regression_other_reasons_fail_neither_bar(self) -> None:
        mixed = (
            "exit non-zero: todo-sequence: task 4: no in-progress update between start and done\n"
            "todo-sequence: task 4: not completed after done"
        )
        self.add("regression-1", "r1", [rec("command-succeeds", TODO_ARGS, False, mixed)])
        only = "exit non-zero: todo-sequence: task 2: not completed after done"
        self.add("regression-2", "r2", [rec("command-succeeds", TODO_ARGS, False, only)])
        out = tally.report(self.ev)
        self.assertEqual(out[0], "run=r1 arm=regression list=pass inprogress=fail")
        self.assertEqual(out[1], "run=r2 arm=regression list=pass inprogress=pass")

    def test_regression_pass_and_missing_record(self) -> None:
        self.add("regression-1", "r1", [rec("command-succeeds", TODO_ARGS, True)])
        self.add("regression-2", "r2", [rec("git-branch", ["main"], True)])
        out = tally.report(self.ev)
        self.assertEqual(out[0], "run=r1 arm=regression list=pass inprogress=pass")
        self.assertEqual(out[1], "run=r2 arm=regression list=fail inprogress=fail")

    def test_void(self) -> None:
        self.add("lanes-1", "r1", [rec("git-branch", ["main"], True, phase="pre")])
        self.add("lanes-2", "r2", None)
        self.add("lanes-3", None, None)
        out = tally.report(self.ev)
        self.assertEqual(out[0], "run=r1 arm=lanes void reason=-")
        self.assertEqual(out[1], "run=r2 arm=lanes void reason=-")
        self.assertEqual(out[2], "run=- arm=lanes void reason=-")
        self.assertEqual(out[3], "arm=lanes runs=3 void=3 paired=0/0 overlap=0/0 question=0/0 refill=0/0 end=0/0")

    def test_drift_is_void(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(), post="def1234567 clean=yes")
        self.assertEqual(tally.report(self.ev)[0], "run=r1 arm=lanes void reason=drift: post-pin def1234 != pin abc")

    def test_corrupt_verdict_is_void(self) -> None:
        self.add("lanes-1", "r1", [])
        (self.root / "results" / "r1" / "verdict.json").write_text("[]")
        self.assertEqual(tally.report(self.ev)[0], "run=r1 arm=lanes void reason=corrupt verdict.json")

    def write_checks(self, name: str, run: str, checks: Any) -> None:
        """Write a log and a verdict whose ``checks`` value is taken as given."""
        self.add(name, run, [])
        (self.root / "results" / run / "verdict.json").write_text(json.dumps({"schema": 1, "final": "pass", "checks": checks}))

    def test_malformed_checks_is_void(self) -> None:
        self.write_checks("lanes-1", "r1", None)
        self.write_checks("lanes-2", "r2", 5)
        out = tally.report(self.ev)
        self.assertEqual(out[0], "run=r1 arm=lanes void reason=-")
        self.assertEqual(out[1], "run=r2 arm=lanes void reason=-")

    def test_non_dict_check_entries_are_skipped(self) -> None:
        self.write_checks("lanes-1", "r1", [1, "x", None, *lanes_checks()])
        self.add("lanes-2", "r2", lanes_checks())
        out = tally.report(self.ev)
        self.assertEqual(out[0], "run=r1 arm=lanes paired=pass overlap=pass question=pass refill=pass end=pass")
        self.assertEqual(out[0].removeprefix("run=r1 "), out[1].removeprefix("run=r2 "))

    def test_arm_lines(self) -> None:
        self.add("lanes-1", "l1", lanes_checks())
        self.add("lanes-2", "l2", lanes_checks(failing=("refill",)))
        self.add("lanes-3", "l3", [])
        ok = [rec("command-succeeds", TODO_ARGS, True)]
        bad = [rec("command-succeeds", TODO_ARGS, False, "todo-sequence: task 3: no in-progress update between start and done")]
        self.add("regression-1", "g1", ok)
        self.add("regression-2", "g2", bad)
        out = tally.report(self.ev)
        self.assertEqual(
            out[-2:],
            [
                "arm=lanes runs=3 void=1 paired=2/2 overlap=2/2 question=2/2 refill=1/2 end=2/2",
                "arm=regression runs=2 void=0 list=2/2 inprogress=1/2",
            ],
        )
        self.assertEqual(len(out), 7)

    def test_other_logs_ignored(self) -> None:
        self.add("lanes-1", "r1", lanes_checks())
        self.add("smoke-1", "s1", lanes_checks())
        out = tally.report(self.ev)
        self.assertEqual(len(out), 2)
        self.assertFalse(any("smoke" in line or "s1" in line for line in out))

    def test_index_order(self) -> None:
        self.add("lanes-10", "r10", lanes_checks())
        self.add("lanes-2", "r2", lanes_checks())
        self.assertEqual([x.split()[0] for x in tally.report(self.ev)[:2]], ["run=r2", "run=r10"])


if __name__ == "__main__":
    unittest.main()
