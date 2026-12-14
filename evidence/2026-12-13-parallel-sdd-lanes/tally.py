"""Tally the parallel SDD lanes campaigns from their launch logs and verdicts.

Usage::

    python3 tally.py <evidence dir>

Only ``logs/lanes-<index>.log`` and ``logs/regression-<index>.log`` are read;
any other log name is ignored. Each log names its run on a ``run-id:`` line;
the verdict is ``<root>/results/<run-id>/verdict.json`` where ``<root>`` is
two levels above the evidence directory. A run is void when its verdict has no
post-phase checks, when no verdict exists, when the verdict cannot be read, or
when its log shows the source root drifted (a ``pin:`` line with no matching
clean ``post-pin:`` line). A non-void run passes a bar only when the bar's
check record passed; a missing record is a fail.

Lanes bars: ``paired``, ``overlap``, ``question`` and ``refill`` are the
``check-lane-sequence --bar`` records of that name; ``end`` needs the
``finished`` record plus the post-phase ``git-branch main``, the unittest,
the ``files-exist``, the worktree-list and the module smoke records (the
``python3 -c`` command importing ``inventory.report``). Regression bars: ``list``
fails on any ``at first dispatch:`` or ``final list:`` reason; ``inprogress``
fails on a ``task <N>: no in-progress update`` reason. A failed record that is
missing, has no reason, or has any line that is not one of the four replay
reason forms (a checker crash, ``no transcript found``) fails both bars.
"""

import json
import re
import sys
from pathlib import Path
from typing import Any

LANES_BARS = ("paired", "overlap", "question", "refill", "end")
REGRESSION_BARS = ("list", "inprogress")
LOG_NAME = re.compile(r"^(?P<arm>lanes|regression)-(?P<index>\d+)\.log$")
# Anchored so ``check-todo-sequence: ...`` (a checker crash) is not read as a
# reason; only a line that begins with ``todo-sequence:`` counts.
REASON = re.compile(r"^(?:exit non-zero: )?todo-sequence:\s*(.*)$")
LIST_REASON = re.compile(r"^(?:at first dispatch:|final list:)")
PROGRESS_REASON = re.compile(r"^task \d+: no in-progress update between start and done$")
LATE_REASON = re.compile(r"^task \d+: not completed after done$")
BAR_ARG = re.compile(r"--bar (\w+)")
Run = tuple[str, dict[str, str], str | None]


def run_id(log: Path) -> str | None:
    """Read the run id from a launch log.

    :param log: A ``logs/<arm>-<index>.log`` file.
    :returns: The ``run-id:`` value, or None when the log has none.
    """
    match = re.search(r"^run-id: (\S+)\s*$", log.read_text(), re.MULTILINE)
    return match.group(1) if match else None


def drift(log: Path) -> str | None:
    """Detect source-root drift from a launch log's pin lines.

    :param log: A ``logs/<arm>-<index>.log`` file.
    :returns: What drifted, or None when there is no ``pin:`` line or the
        ``post-pin:`` line matches it and is clean.
    """
    text = log.read_text()
    pin = re.search(r"^pin: (\S+)\s*$", text, re.MULTILINE)
    if pin is None:
        return None
    post = re.search(r"^post-pin: (\S+)(?: clean=(\S+))?\s*$", text, re.MULTILINE)
    if post is None:
        return "no post-pin"
    if post.group(1) == "unreadable":
        return "unreadable"
    if post.group(1) != pin.group(1):
        return f"post-pin {post.group(1)[:7]} != pin {pin.group(1)[:7]}"
    if post.group(2) != "yes":
        return "dirty"
    return None


def reasons(detail: str | None) -> list[str]:
    """List the todo-sequence reasons in a check's detail.

    The runner prefixes the command output with ``exit non-zero: ``. A line
    that begins with ``todo-sequence:`` (after that prefix) yields its text;
    any other non-empty line is kept whole so it fails to match a recognized
    form.

    :param detail: The check record's detail text.
    :returns: The non-empty reasons, in order.
    """
    found = []
    for line in (detail or "").splitlines():
        match = REASON.match(line)
        text = (match.group(1) if match else line.removeprefix("exit non-zero: ")).strip()
        if text:
            found.append(text)
    return found


def recognized(reason: str) -> bool:
    """Tell whether a reason is one of the four forms the replay emits."""
    return any(p.match(reason) for p in (LIST_REASON, PROGRESS_REASON, LATE_REASON))


def passed(rec: dict[str, Any] | None) -> bool:
    """Tell whether a check record exists and passed."""
    return rec is not None and rec.get("passed") is True


def find(post: list[dict[str, Any]], check: str, needle: str) -> dict[str, Any] | None:
    """Find the first post-phase record of ``check`` with ``needle`` in an arg."""
    for rec in post:
        if rec.get("check") == check and any(needle in a for a in rec.get("args", [])):
            return rec
    return None


def lanes_bars(post: list[dict[str, Any]]) -> dict[str, str]:
    """Score the lanes bars from a run's post-phase records."""
    def bar(name: str) -> dict[str, Any] | None:
        for rec in post:
            if rec.get("check") != "command-succeeds":
                continue
            for arg in rec.get("args", []):
                if "check-lane-sequence" in arg and (m := BAR_ARG.search(arg)) and m.group(1) == name:
                    return rec
        return None

    end = [
        bar("finished"),
        find(post, "git-branch", "main"),
        find(post, "command-succeeds", "python3 -m unittest discover -s tests"),
        next((r for r in post if r.get("check") == "files-exist"), None),
        find(post, "command-succeeds", "git worktree list"),
        find(post, "command-succeeds", "from inventory.report import report"),
    ]
    scores = {name: bar(name) for name in ("paired", "overlap", "question", "refill")}
    result = {name: "pass" if passed(rec) else "fail" for name, rec in scores.items()}
    result["end"] = "pass" if all(passed(r) for r in end) else "fail"
    return result


def regression_bars(post: list[dict[str, Any]]) -> dict[str, str]:
    """Score the regression bars from a run's post-phase records."""
    rec = find(post, "command-succeeds", "check-todo-sequence")
    if passed(rec):
        return {"list": "pass", "inprogress": "pass"}
    found = reasons(rec.get("detail") if rec else None)
    # Fail closed: a missing record, no reason, or any unrecognized line (a
    # checker crash, "no transcript found") fails both bars. Among recognized
    # reasons, "not completed after done" is not list content and fails neither.
    if not found or not all(recognized(r) for r in found):
        return {"list": "fail", "inprogress": "fail"}
    list_fail = any(LIST_REASON.match(r) for r in found)
    progress_fail = any(PROGRESS_REASON.match(r) for r in found)
    return {"list": "fail" if list_fail else "pass", "inprogress": "fail" if progress_fail else "pass"}


def read_run(root: Path, arm: str, log: Path) -> Run:
    """Read one run's verdict and score its bars.

    :param root: The evals root holding ``results/``.
    :param arm: ``lanes`` or ``regression``.
    :param log: The run's launch log.
    :returns: ``(run id or -, bar scores, void reason)``. The scores are empty
        and the reason is ``-`` or a description when the run is void.
    """
    rid = run_id(log)
    verdict = root / "results" / (rid or "") / "verdict.json"
    if rid is None or not verdict.exists():
        return (rid or "-", {}, "-")
    found = drift(log)
    try:
        data: Any = json.loads(verdict.read_text())
    except (OSError, ValueError):
        data = None
    if not isinstance(data, dict):
        return (rid, {}, "corrupt verdict.json")
    checks = data.get("checks")
    # A malformed checks field is no post checks: the run is void, as the
    # mirror voids a verdict with none.
    post = [
        c
        for c in (checks if isinstance(checks, list) else [])
        if isinstance(c, dict) and c.get("phase") == "post"
    ]
    if found is not None:
        return (rid, {}, f"drift: {found}")
    if not post:
        return (rid, {}, "-")
    return (rid, lanes_bars(post) if arm == "lanes" else regression_bars(post), None)


def report(evidence: Path) -> list[str]:
    """Build the tally lines for an evidence directory.

    :param evidence: ``<root>/evidence/<slug>``.
    :returns: One ``run=`` line per run, then one ``arm=`` line per arm.
    """
    root = evidence.parent.parent
    arms: dict[str, list[tuple[int, Path]]] = {"lanes": [], "regression": []}
    for log in (evidence / "logs").glob("*.log"):
        match = LOG_NAME.match(log.name)
        if match:
            arms[match["arm"]].append((int(match["index"]), log))
    run_lines: list[str] = []
    arm_lines: list[str] = []
    for arm, bars in (("lanes", LANES_BARS), ("regression", REGRESSION_BARS)):
        if not arms[arm]:
            continue
        runs = [read_run(root, arm, log) for _, log in sorted(arms[arm])]
        for rid, scores, void in runs:
            if void is not None:
                run_lines.append(f"run={rid} arm={arm} void reason={void}")
            else:
                run_lines.append(f"run={rid} arm={arm} " + " ".join(f"{b}={scores[b]}" for b in bars))
        live = [r for r in runs if r[2] is None]
        counts = " ".join(f"{b}={sum(r[1][b] == 'pass' for r in live)}/{len(live)}" for b in bars)
        arm_lines.append(f"arm={arm} runs={len(runs)} void={len(runs) - len(live)} {counts}")
    return run_lines + arm_lines


def main(argv: list[str]) -> int:
    """Print the tally for the evidence directory named in ``argv``.

    :param argv: Command-line arguments after the program name.
    :returns: Process exit status.
    """
    if len(argv) != 1:
        print("usage: tally.py <evidence dir>", file=sys.stderr)
        return 2
    print("\n".join(report(Path(argv[0]).resolve())))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
