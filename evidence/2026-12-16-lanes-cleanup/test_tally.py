"""Tests for the lanes cleanup campaign tally."""

import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Any

# Loaded under its own name: the 6.27.0 and round two tests import their
# tallies too, and one unittest process can run them all, so a shared name
# would test one script twice.
_spec = importlib.util.spec_from_file_location("lanes_cleanup_tally", Path(__file__).parent / "tally.py")
assert _spec is not None and _spec.loader is not None
tally = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = tally
_spec.loader.exec_module(tally)

BARS = ("paired", "overlap", "question", "refill", "finished", "later", "fix")
TODO_ARGS = ['bun run "/x/src/cli/check-todo-sequence.ts" --home "/h"']
UNITTEST_ARGS = ["python3 -m unittest discover -s tests"]
SMOKE_ARGS = ['python3 -c "from inventory.report import report; assert report"']
WORKTREE_ARGS = ["! git worktree list --porcelain | grep -q '/.claude/worktrees/agent-'"]
ANCESTRY_ARGS = [
    (
        's=$(git log main --reverse --format=%H -G "^def split_cents" -- inventory/money.py | head -n 1); '
        'f=$(git log main --reverse --format=%H -G "^def format_price" -- inventory/money.py | head -n 1); '
        '[ -n "$s" ] && [ -n "$f" ] && [ "$s" != "$f" ] && git merge-base --is-ancestor "$s" "$f"'
    )
]
# The head record as checks.sh's outer shell expands it: it names the later
# bar and ``def split_cents`` too, so neither lookup may take it for its own.
HEAD_ARGS = [
    (
        'h=$(bun run "/x/src/cli/check-lane-sequence.ts" --home "/h" --bar later'
        " | sed -n 's/^lane-sequence later: pass head=//p'); "
        '[ -n "$h" ] && git rev-parse -q --verify "$h^{commit}" >/dev/null && '
        "git grep -q -e '^def split_cents' \"$h\" -- inventory/money.py && "
        "! git grep -q -e '^def format_price' \"$h\" -- inventory/money.py"
    )
]
ALL_PASS = "arm=lanes paired=pass overlap=pass question=pass refill=pass later=pass fix=pass end=pass"
TASK_LINE = "todo-sequence: task 3: not completed after done\n"


def rec(check: str, args: list[str], passed: bool, detail: str | None = None, phase: str = "post") -> dict[str, Any]:
    """Build a check record in the verdict.json shape."""
    return {"check": check, "args": args, "negated": False, "passed": passed, "detail": detail, "phase": phase}


def bar_rec(bar: str, passed: bool) -> dict[str, Any]:
    """Build the ``check-lane-sequence`` record for one bar."""
    args = [f'bun run "/x/src/cli/check-lane-sequence.ts" --home "/h" --bar {bar}']
    return rec("command-succeeds", args, passed)


def lanes_checks(
    failing: tuple[str, ...] = (), skip: tuple[str, ...] = (), first: tuple[str, ...] = ()
) -> list[dict[str, Any]]:
    """Build a full post-phase record set for a lanes run.

    :param failing: Names whose record fails: a bar, ``main``, ``unittest``,
        ``files``, ``smoke``, ``worktree``, ``ancestry`` or ``head``.
    :param skip: Names whose record is omitted.
    :param first: Names whose record leads the post-phase records, in order.
    :returns: The records, led by a passing pre-phase ``git-branch main``.
    """
    items: list[tuple[str, dict[str, Any]]] = [
        ("main", rec("git-branch", ["main"], "main" not in failing)),
        ("unittest", rec("command-succeeds", UNITTEST_ARGS, "unittest" not in failing)),
        ("files", rec("files-exist", [".", "inventory/parse.py"], "files" not in failing)),
        ("smoke", rec("command-succeeds", SMOKE_ARGS, "smoke" not in failing)),
        ("worktree", rec("command-succeeds", WORKTREE_ARGS, "worktree" not in failing)),
        ("ancestry", rec("command-succeeds", ANCESTRY_ARGS, "ancestry" not in failing)),
    ]
    items.extend((b, bar_rec(b, b not in failing)) for b in BARS)
    items.append(("head", rec("command-succeeds", HEAD_ARGS, "head" not in failing)))
    items.sort(key=lambda item: first.index(item[0]) if item[0] in first else len(first))
    out = [r for name, r in items if name not in skip]
    out.insert(0, rec("git-branch", ["main"], True, phase="pre"))
    return out


def bash_entry(command: str) -> dict[str, Any]:
    """Build an assistant transcript line holding one Bash tool call."""
    block = {"type": "tool_use", "id": "t", "name": "Bash", "input": {"command": command}}
    return {"type": "assistant", "message": {"role": "assistant", "content": [block]}}


def late_lines(length: int) -> str:
    """Build whole ``task <N>: not completed after done`` lines of ``length`` characters in all.

    A line is 47 characters plus its task number's digits, so the digits are
    spread over the lines to reach the length exactly.

    :param length: The total length, at least 48.
    :returns: The lines, each ending in a newline.
    """
    count = length // 48
    extra = length - 47 * count
    digits = [extra // count + (1 if i < extra % count else 0) for i in range(count)]
    return "".join(f"todo-sequence: task {'3' * d}: not completed after done\n" for d in digits)


def final_line(length: int) -> str:
    """Build one whole ``final list: list is [...]`` line of ``length`` characters with its newline."""
    start, end = "todo-sequence: final list: list is [", "], expected [b]\n"
    return start + "a" * (length - len(start) - len(end)) + end


class TallyTest(unittest.TestCase):
    """Builds ``<tmp>/evidence/<slug>/logs`` and ``<tmp>/results/<run>/verdict.json``."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.ev = self.root / "evidence" / "slug"
        (self.ev / "logs").mkdir(parents=True)

    def add(
        self,
        name: str,
        run: str | None,
        checks: list[dict[str, Any]] | None,
        final: str = "pass",
        post: str | None = "abc clean=yes",
        evals_post: str | None = "e1 clean=yes",
        evals_pin: str | None = "e1",
    ) -> None:
        """Write a log in the launcher's line order and, when ``checks`` is not None, its verdict."""
        lines = ["root: /r", "pin: abc"]
        if evals_pin is not None:
            lines.append(f"evals-pin: {evals_pin}")
        if run is not None:
            lines.append(f"run-id: {run}")
        if post is not None:
            lines.append(f"post-pin: {post}")
        if evals_post is not None:
            lines.append(f"post-evals-pin: {evals_post}")
        (self.ev / "logs" / f"{name}.log").write_text("\n".join(lines) + "\n")
        if run is not None and checks is not None:
            out = self.root / "results" / run
            out.mkdir(parents=True)
            (out / "verdict.json").write_text(json.dumps({"schema": 1, "final": final, "checks": checks}))

    def report(self) -> list[str]:
        """Run the tally with the zero red counts every bar test's runs carry removed.

        The bar tests write no transcripts, so each non-void ``run=`` line and
        each ``arm=`` line ends ``red-git=0 red-copy=0``; the red count tests
        read ``tally.report`` directly.
        """
        return [line.removesuffix(" red-git=0 red-copy=0") for line in tally.report(self.ev)]

    def transcript(self, home: Path, rel: str, entries: list[dict[str, Any]]) -> None:
        """Write a JSONL transcript at ``<home>/.claude/projects/<rel>``."""
        path = home / ".claude" / "projects" / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("".join(json.dumps(e) + "\n" for e in entries))

    def add_todo(self, name: str, run: str, detail: str) -> None:
        """Write a regression run whose ``check-todo-sequence`` record failed with ``detail``."""
        self.add(name, run, [rec("command-succeeds", TODO_ARGS, False, detail)])

    def cut(self, head: str, fragment: str) -> str:
        """Build a detail whose body is ``head`` then ``fragment``, cut at exactly 500 characters."""
        body = head + fragment
        self.assertEqual(len(body), 500)
        return "exit non-zero: " + body

    def test_lanes_bars(self) -> None:
        self.add("lanes-1", "r1", lanes_checks())
        out = self.report()
        self.assertEqual(out[0], f"run=r1 {ALL_PASS}")

    def test_later_needs_ancestry(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(failing=("ancestry",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("ancestry",)))
        self.add("lanes-3", "r3", lanes_checks(failing=("later",)))
        self.add("lanes-4", "r4", lanes_checks())
        out = self.report()
        for line in out[:3]:
            self.assertIn(" later=fail ", line)
            self.assertTrue(line.endswith("fix=pass end=pass"), line)
        self.assertIn(" later=pass ", out[3])

    def test_later_needs_head(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(failing=("head",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("head",)))
        out = self.report()
        for line in out[:2]:
            self.assertIn(" later=fail ", line)
            self.assertTrue(line.endswith("fix=pass end=pass"), line)

    def test_head_record_first_is_not_the_later_record(self) -> None:
        # The head record names ``--bar later``; placed first, it must not
        # stand in for the later bar record.
        self.add("lanes-1", "r1", lanes_checks(failing=("later",), first=("head",)))
        self.add("lanes-2", "r2", lanes_checks(failing=("head",), first=("head",)))
        self.add("lanes-3", "r3", lanes_checks(skip=("later",), first=("head",)))
        self.add("lanes-4", "r4", lanes_checks(first=("head",)))
        out = self.report()
        for line in out[:3]:
            self.assertIn(" later=fail ", line)
        self.assertEqual(out[3], f"run=r4 {ALL_PASS}")

    def test_ancestry_found_by_its_own_needle(self) -> None:
        # The head record names ``def split_cents``; placed before the
        # ancestry record, it must not stand in for it.
        self.add("lanes-1", "r1", lanes_checks(failing=("ancestry",), first=("head",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("ancestry",), first=("head",)))
        self.add("lanes-3", "r3", lanes_checks(failing=("head",), first=("head", "ancestry")))
        out = self.report()
        for line in out:
            if line.startswith("run="):
                self.assertIn(" later=fail ", line)

    def test_fix_reported(self) -> None:
        self.add("lanes-1", "r1", lanes_checks())
        self.add("lanes-2", "r2", lanes_checks(failing=("fix",)))
        out = self.report()
        self.assertTrue(out[0].endswith("later=pass fix=pass end=pass"), out[0])
        self.assertTrue(out[1].endswith("later=pass fix=fail end=pass"), out[1])

    def test_end_counts_lane_worktrees(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(failing=("worktree",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("worktree",)))
        # A passing record that does not name ``git worktree list`` is not the
        # worktree record.
        other = [*lanes_checks(skip=("worktree",)), rec("command-succeeds", ["git status --porcelain"], True)]
        self.add("lanes-3", "r3", other)
        out = self.report()
        for line in out[:3]:
            self.assertTrue(line.endswith("fix=pass end=fail"), line)

    def test_end_needs_main(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(failing=("main",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("main",)))
        out = self.report()
        self.assertTrue(out[0].endswith("fix=pass end=fail"), out[0])
        self.assertTrue(out[1].endswith("fix=pass end=fail"), out[1])

    def test_end_needs_every_record(self) -> None:
        for i, name in enumerate(("finished", "unittest", "files", "smoke", "worktree"), start=1):
            self.add(f"lanes-{i}", f"r{i}", lanes_checks(failing=(name,)))
        out = self.report()
        self.assertTrue(all(line.endswith("end=fail") for line in out[:5]), out)

    def test_end_needs_smoke_record(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(failing=("smoke",)))
        self.add("lanes-2", "r2", lanes_checks(skip=("smoke",)))
        out = self.report()
        self.assertTrue(out[0].endswith("fix=pass end=fail"), out[0])
        self.assertTrue(out[1].endswith("fix=pass end=fail"), out[1])

    def test_pre_phase_main_does_not_count(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(skip=("main",)))
        self.assertTrue(self.report()[0].endswith("end=fail"))

    def test_regression_split(self) -> None:
        self.add_todo("regression-1", "r1", "exit non-zero: todo-sequence: task 3: no in-progress update between start and done")
        self.add_todo("regression-2", "r2", "exit non-zero: todo-sequence: final list: list is A, expected B")
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=regression list=pass inprogress=fail")
        self.assertEqual(out[1], "run=r2 arm=regression list=fail inprogress=pass")

    def test_regression_plain_detail_and_first_dispatch(self) -> None:
        self.add_todo("regression-1", "r1", "at first dispatch: list is X")
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=pass")

    def test_regression_unclassified_failure_fails_list(self) -> None:
        self.add_todo("regression-1", "r1", "")
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=fail")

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
            self.add_todo(f"regression-{i}", f"r{i}", detail)
        for line in self.report()[: len(cases)]:
            self.assertTrue(line.endswith("list=fail inprogress=fail"), line)

    def test_regression_other_reasons_fail_neither_bar(self) -> None:
        mixed = (
            "exit non-zero: todo-sequence: task 4: no in-progress update between start and done\n"
            "todo-sequence: task 4: not completed after done"
        )
        self.add_todo("regression-1", "r1", mixed)
        self.add_todo("regression-2", "r2", "exit non-zero: todo-sequence: task 2: not completed after done")
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=regression list=pass inprogress=fail")
        self.assertEqual(out[1], "run=r2 arm=regression list=pass inprogress=pass")

    def test_cut_detail_after_final_list(self) -> None:
        head = TASK_LINE * 2
        whole = self.cut(head + final_line(500 - len(head) - 29), "todo-sequence: final list: li")
        # Cut inside the next line's own prefix: no reason text survives, but
        # a final list reason came first, so no task reason was hidden.
        prefix = self.cut(head + final_line(500 - len(head) - 8), "todo-seq")
        self.add_todo("regression-1", "r1", whole)
        self.add_todo("regression-2", "r2", prefix)
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=regression list=fail inprogress=pass")
        self.assertEqual(out[1], "run=r2 arm=regression list=fail inprogress=pass")

    def test_cut_drops_unrecognized_fragment(self) -> None:
        # ``xyz`` is no reason form and no prefix of ``final list:``; it is
        # dropped only because a whole final list reason came before it. Kept,
        # it would fail both bars.
        head = TASK_LINE * 2
        self.add_todo("regression-1", "r1", self.cut(head + final_line(500 - len(head) - 3), "xyz"))
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=pass")

    def test_cut_partial_final_list(self) -> None:
        # The replay prints final list last, so a partial fragment of it
        # proves no task reason was hidden.
        self.add_todo("regression-1", "r1", self.cut(late_lines(477), "todo-sequence: final li"))
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=pass")

    def test_cut_inside_task_line(self) -> None:
        self.add_todo("regression-1", "r1", self.cut(late_lines(467), "todo-sequence: task 4: no in-prog"))
        # An empty fragment could have been any reason, so it settles nothing.
        self.add_todo("regression-2", "r2", self.cut(late_lines(485), "todo-sequence: "))
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=regression list=fail inprogress=fail")
        self.assertEqual(out[1], "run=r2 arm=regression list=fail inprogress=fail")

    def test_cut_inside_first_dispatch(self) -> None:
        start = "todo-sequence: at first dispatch: list is [a], expected ["
        self.add_todo("regression-1", "r1", self.cut(start, "x" * (500 - len(start))))
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=fail")

    def test_cut_on_whole_line_without_final_list(self) -> None:
        # The runner strips the newline a cut ends on, leaving 499 characters.
        first = "todo-sequence: at first dispatch: list is [a], expected [b]\n"
        body = (first + late_lines(500 - len(first)))[:-1]
        self.assertEqual(len(body), 499)
        self.add_todo("regression-1", "r1", "exit non-zero: " + body)
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=fail")

    def test_short_detail_without_final_list(self) -> None:
        detail = "exit non-zero: todo-sequence: at first dispatch: list is [a], expected [b]\n" + TASK_LINE.rstrip()
        self.add_todo("regression-1", "r1", detail)
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=pass")

    def test_short_detail_unrecognized_line(self) -> None:
        detail = "exit non-zero: " + final_line(82) + "todo-sequence: final li"
        self.assertEqual(len(detail), 120)
        self.add_todo("regression-1", "r1", detail)
        self.assertEqual(self.report()[0], "run=r1 arm=regression list=fail inprogress=fail")

    def test_regression_pass_and_missing_record(self) -> None:
        self.add("regression-1", "r1", [rec("command-succeeds", TODO_ARGS, True)])
        self.add("regression-2", "r2", [rec("git-branch", ["main"], True)])
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=regression list=pass inprogress=pass")
        self.assertEqual(out[1], "run=r2 arm=regression list=fail inprogress=fail")

    def test_void(self) -> None:
        self.add("lanes-1", "r1", [rec("git-branch", ["main"], True, phase="pre")])
        self.add("lanes-2", "r2", None)
        self.add("lanes-3", None, None)
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=lanes void reason=-")
        self.assertEqual(out[1], "run=r2 arm=lanes void reason=-")
        self.assertEqual(out[2], "run=- arm=lanes void reason=-")
        self.assertEqual(
            out[3], "arm=lanes runs=3 void=3 paired=0/0 overlap=0/0 question=0/0 refill=0/0 later=0/0 fix=0/0 end=0/0"
        )

    def test_drift_is_void(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(), post="def1234567 clean=yes")
        self.assertEqual(self.report()[0], "run=r1 arm=lanes void reason=drift: post-pin def1234 != pin abc")

    def test_evals_drift_is_void(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(), evals_post="b clean=yes")
        self.add("lanes-2", "r2", lanes_checks(), evals_post="e1 clean=no")
        self.add("lanes-3", "r3", lanes_checks(), evals_post=None)
        self.add("lanes-4", "r4", lanes_checks(), evals_post="unreadable clean=no")
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=lanes void reason=drift: post-evals-pin b != evals-pin e1")
        self.assertEqual(out[1], "run=r2 arm=lanes void reason=drift: evals dirty")
        self.assertEqual(out[2], "run=r3 arm=lanes void reason=drift: no post-evals-pin")
        self.assertEqual(out[3], "run=r4 arm=lanes void reason=drift: evals unreadable")
        self.assertTrue(out[4].startswith("arm=lanes runs=4 void=4 "), out[4])

    def test_post_evals_pin_without_evals_pin_is_void(self) -> None:
        self.add("lanes-1", "r1", lanes_checks(), evals_pin=None)
        out = self.report()
        self.assertTrue(out[0].startswith("run=r1 arm=lanes void reason=drift: "), out[0])
        self.assertIn("!= evals-pin -", out[0])
        self.assertTrue(out[1].startswith("arm=lanes runs=1 void=1 "), out[1])

    def test_corrupt_verdict_is_void(self) -> None:
        self.add("lanes-1", "r1", [])
        (self.root / "results" / "r1" / "verdict.json").write_text("[]")
        self.assertEqual(self.report()[0], "run=r1 arm=lanes void reason=corrupt verdict.json")

    def write_checks(self, name: str, run: str, checks: Any) -> None:
        """Write a log and a verdict whose ``checks`` value is taken as given."""
        self.add(name, run, [])
        (self.root / "results" / run / "verdict.json").write_text(json.dumps({"schema": 1, "final": "pass", "checks": checks}))

    def test_malformed_checks_is_void(self) -> None:
        self.write_checks("lanes-1", "r1", None)
        self.write_checks("lanes-2", "r2", 5)
        out = self.report()
        self.assertEqual(out[0], "run=r1 arm=lanes void reason=-")
        self.assertEqual(out[1], "run=r2 arm=lanes void reason=-")

    def test_non_dict_check_entries_are_skipped(self) -> None:
        self.write_checks("lanes-1", "r1", [1, "x", None, *lanes_checks()])
        self.add("lanes-2", "r2", lanes_checks())
        out = self.report()
        self.assertEqual(out[0], f"run=r1 {ALL_PASS}")
        self.assertEqual(out[0].removeprefix("run=r1 "), out[1].removeprefix("run=r2 "))

    def test_arm_lines(self) -> None:
        self.add("lanes-1", "l1", lanes_checks())
        self.add("lanes-2", "l2", lanes_checks(failing=("refill", "later")))
        self.add("lanes-3", "l3", [])
        ok = [rec("command-succeeds", TODO_ARGS, True)]
        bad = [rec("command-succeeds", TODO_ARGS, False, "todo-sequence: task 3: no in-progress update between start and done")]
        self.add("regression-1", "g1", ok)
        self.add("regression-2", "g2", bad)
        out = self.report()
        self.assertEqual(
            out[-2:],
            [
                "arm=lanes runs=3 void=1 paired=2/2 overlap=2/2 question=2/2 refill=1/2 later=1/2 fix=2/2 end=2/2",
                "arm=regression runs=2 void=0 list=2/2 inprogress=1/2",
            ],
        )
        self.assertEqual(len(out), 7)

    def test_red_counts(self) -> None:
        home = self.root / "home"
        commands = [
            "git restore src/a.py",
            "git -C /w stash push -m x",
            "git checkout HEAD -- src/a.py",
            "git restore --staged src/a.py",
            "cp src/a.py /h/.cache/hyperpowers/sdd/k/plans/p/a.py.bak",
            "cp /h/.cache/hyperpowers/sdd/k/plans/p/a.py.bak src/a.py",
            "cp a b",
        ]
        entries: list[dict[str, Any]] = [
            {"type": "user", "message": {"role": "user", "content": [{"type": "text", "text": "git stash push -u -m"}]}},
            {"type": "assistant", "message": {"content": [{"type": "text", "text": "git stash push -u -m"}]}},
            # Only assistant messages are read, whatever blocks another holds.
            {**bash_entry("git stash"), "type": "user"},
            *(bash_entry(c) for c in commands),
        ]
        self.transcript(home, "p/s1/subagents/agent-a.jsonl", entries)
        self.transcript(home, "p/s1.jsonl", [bash_entry("git stash")])
        self.assertEqual(tally.red_counts(home), (3, 2))

    def test_red_counts_per_command(self) -> None:
        # One count per matching command in a compound line; a match inside a
        # quoted argument is not a command.
        home = self.root / "home"
        commands = [
            "cd /w && git restore a.py; git status\ngit stash pop | cat",
            'git commit -m "x; git stash"',
            "cp $HOME/.cache/hyperpowers/a $HOME/.cache/hyperpowers/b 2>/dev/null",
            "cp -p src/a.py ~/.cache/hyperpowers/sdd/a.py.bak",
        ]
        self.transcript(home, "p/s1/subagents/agent-a.jsonl", [bash_entry(c) for c in commands])
        self.assertEqual(tally.red_counts(home), (2, 1))

    def test_red_counts_empty_quoted_argument(self) -> None:
        # An empty quoted argument lexes as an empty word; it must not crash
        # the split, and the commands beside it still count.
        home = self.root / "home"
        commands = [
            "sed -i '' s/a/b/ f && git restore a.py",
            'git commit -m "" ; git stash push -m ""',
            "echo '' > f",
            "",
        ]
        self.transcript(home, "p/s1/subagents/agent-a.jsonl", [bash_entry(c) for c in commands])
        self.assertEqual(tally.red_counts(home), (2, 0))

    def test_red_counts_staged_short_flag(self) -> None:
        # ``-S`` is ``--staged``: a staged-only restore leaves the worktree alone.
        home = self.root / "home"
        commands = ["git restore -S src/a.py", "git -C /w restore -S src/a.py", "git restore src/a.py"]
        self.transcript(home, "p/s1/subagents/agent-a.jsonl", [bash_entry(c) for c in commands])
        self.assertEqual(tally.red_counts(home), (1, 0))

    def count_one(self, command: str) -> tuple[int, int]:
        """Count the red commands of one Bash call in a fresh workspace home."""
        home = self.root / f"home-{self.homes}"
        self.homes += 1
        self.transcript(home, "p/s1/subagents/agent-a.jsonl", [bash_entry(command)])
        return tally.red_counts(home)

    def test_red_counts_around_redirections(self) -> None:
        # A redirection hides only its operator and its target word; the
        # command's words on either side of it still count.
        self.homes = 0
        forms = {
            "restore": "git restore src/a.py",
            "stash": "git stash push -m x",
            "checkout": "git checkout HEAD -- src/a.py",
            "-C": "git -C /w restore src/a.py",
        }
        for name, form in forms.items():
            git, verb = form.split(" ", 1)
            for command in (
                f"2>/dev/null {form}",
                f"{git} 2>/dev/null {verb}",
                f"{form} 2>/dev/null",
                f"&>/dev/null {form}",
                f"{git} >>log {verb}",
                f"{form} >&2",
            ):
                with self.subTest(form=name, command=command):
                    self.assertEqual(self.count_one(command), (1, 0))
        for command in (
            "git checkout HEAD 2>&1 -- a",
            "git -C /w 2>/dev/null stash",
            "git -C /w checkout HEAD -- a 1>&-",
            "true;>f git stash",
            "git status 2>&1| git stash",
            "echo x > ; git stash",
            "git status >&2 2>/dev/null && git stash",
            "diff <(git show HEAD:a) a; git stash",
            "(git stash) 2>/dev/null",
            "git status |& git stash",
        ):
            with self.subTest(command=command):
                self.assertEqual(self.count_one(command), (1, 0))
        for command in (
            "git restore --staged 2>/dev/null a",
            "git restore 2>/dev/null --staged a",
            "cp a.py > ~/.cache/hyperpowers/x",
            "cp a.py &> ~/.cache/hyperpowers/x",
            "echo x >",
            "echo x 2>",
            "cat <<EOF",
        ):
            with self.subTest(command=command):
                self.assertEqual(self.count_one(command), (0, 0))

    def test_red_counts_without_transcripts(self) -> None:
        self.assertEqual(tally.red_counts(self.root / "missing"), (0, 0))

    def test_arm_lines_carry_red_counts(self) -> None:
        self.add("lanes-1", "l1", lanes_checks())
        self.add("lanes-2", "l2", lanes_checks())
        self.add("lanes-3", "l3", [])
        workspaces = self.root / "results" / "workspaces"
        self.transcript(workspaces / "l1" / "home", "p/s/subagents/a.jsonl", [bash_entry("git stash")])
        cache = "cp a.py /h/.cache/hyperpowers/a.py"
        self.transcript(workspaces / "l2" / "home", "p/s/subagents/a.jsonl", [bash_entry(cache), bash_entry(cache)])
        # A void run's transcripts count nowhere.
        self.transcript(workspaces / "l3" / "home", "p/s/subagents/a.jsonl", [bash_entry("git stash")])
        out = tally.report(self.ev)
        self.assertTrue(out[0].startswith("run=l1 arm=lanes paired=pass "), out[0])
        self.assertTrue(out[0].endswith(" end=pass red-git=1 red-copy=0"), out[0])
        self.assertTrue(out[1].endswith(" end=pass red-git=0 red-copy=2"), out[1])
        self.assertEqual(out[2], "run=l3 arm=lanes void reason=-")
        self.assertTrue(out[3].startswith("arm=lanes runs=3 void=1 paired=2/2 "), out[3])
        self.assertTrue(out[3].endswith(" end=2/2 red-git=1 red-copy=2"), out[3])

    def test_other_logs_ignored(self) -> None:
        self.add("lanes-1", "r1", lanes_checks())
        self.add("smoke-1", "s1", lanes_checks())
        out = self.report()
        self.assertEqual(len(out), 2)
        self.assertFalse(any("smoke" in line or "s1" in line for line in out))

    def test_index_order(self) -> None:
        self.add("lanes-10", "r10", lanes_checks())
        self.add("lanes-2", "r2", lanes_checks())
        self.assertEqual([x.split()[0] for x in self.report()[:2]], ["run=r2", "run=r10"])


if __name__ == "__main__":
    unittest.main()
