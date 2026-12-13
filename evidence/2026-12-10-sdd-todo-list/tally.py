"""Tally the SDD todo-list campaigns from their launch logs and verdicts.

Usage::

    python3 tally.py <evidence dir>

Each ``logs/<arm>-<index>.log`` names its run on a ``run-id:`` line; the
verdict is ``<root>/results/<run-id>/verdict.json`` where ``<root>`` is two
levels above the evidence directory. A run is void when its verdict has no
post-phase checks (a setup or transport failure), when no verdict exists, or
when its log shows the source root drifted: a ``pin:`` line with no
``post-pin:`` line, or a ``post-pin:`` that is unreadable, dirty, or at a
different sha. A drift-void run prints ``reason=drift: ...``.
A non-void run counts as pass only when its ``check-todo-sequence`` check
record passed; every other non-void run counts as fail.
"""

import json
import re
import sys
from pathlib import Path
from typing import Any

ARM_ORDER = ("control", "treatment")
LOG_NAME = re.compile(r"^(?P<arm>.+)-(?P<index>\d+)\.log$")
REASON = re.compile(r"todo-sequence:\s*(.*)")


def run_id(log: Path) -> str | None:
    """Read the run id from a launch log.

    :param log: A ``logs/<arm>-<index>.log`` file.
    :returns: The ``run-id:`` value, or None when the log has none.
    """
    match = re.search(r"^run-id: (\S+)\s*$", log.read_text(), re.MULTILINE)
    return match.group(1) if match else None


def drift(log: Path) -> str | None:
    """Detect source-root drift from a launch log's pin lines.

    The plugin loads live from the root, so a run whose root changed or was
    not confirmed unchanged after the session cannot be attributed to its pin.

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


def first_reason(detail: str | None) -> str:
    """Find the first todo-sequence reason in a check's detail.

    The runner prefixes the command output with ``exit non-zero: `` so the
    first reason is matched anywhere in a line, not only at its start.

    :param detail: The check record's detail text.
    :returns: The reason without its ``todo-sequence:`` prefix, or ``-``.
    """
    for line in (detail or "").splitlines():
        match = REASON.search(line)
        if match and match.group(1).strip():
            return match.group(1).strip()
    return "-"


def read_run(root: Path, log: Path) -> tuple[str, str, str, str, bool]:
    """Read one run's verdict.

    :param root: The evals root holding ``results/``.
    :param log: The run's launch log.
    :returns: ``(run id or -, final, todo, reason, is_void)``.
    """
    rid, final, todo, reason, void = read_verdict(root, log)
    found = drift(log)
    if found is None:
        return (rid, final, todo, reason, void)
    return (rid, final, todo, f"drift: {found}", True)


def read_verdict(root: Path, log: Path) -> tuple[str, str, str, str, bool]:
    """Read one run's verdict, ignoring source drift.

    :param root: The evals root holding ``results/``.
    :param log: The run's launch log.
    :returns: ``(run id or -, final, todo, reason, is_void)``. A verdict that exists but cannot be
        read as a JSON object is void with the reason ``corrupt verdict.json``.
    """
    rid = run_id(log)
    verdict = root / "results" / (rid or "") / "verdict.json"
    if rid is None or not verdict.exists():
        return (rid or "-", "missing", "missing", "-", True)
    try:
        data: Any = json.loads(verdict.read_text())
    except (OSError, ValueError):
        data = None
    if not isinstance(data, dict):
        return (rid, "missing", "missing", "corrupt verdict.json", True)
    post = [c for c in data.get("checks", []) if c.get("phase") == "post"]
    final = str(data.get("final", "missing"))
    if not post:
        return (rid, final, "missing", "-", True)
    for rec in post:
        if rec.get("check") == "command-succeeds" and any("check-todo-sequence" in a for a in rec.get("args", [])):
            if rec.get("passed") is True:
                return (rid, final, "pass", "-", False)
            return (rid, final, "fail", first_reason(rec.get("detail")), False)
    return (rid, final, "missing", "-", False)


def report(evidence: Path) -> list[str]:
    """Build the tally lines for an evidence directory.

    :param evidence: ``<root>/evidence/<slug>``.
    :returns: Per arm, an ``arm=`` line followed by one ``run=`` line per run.
    """
    root = evidence.parent.parent
    arms: dict[str, list[tuple[int, Path]]] = {}
    for log in (evidence / "logs").glob("*.log"):
        match = LOG_NAME.match(log.name)
        if match:
            arms.setdefault(match["arm"], []).append((int(match["index"]), log))
    ordered = [a for a in ARM_ORDER if a in arms] + sorted(a for a in arms if a not in ARM_ORDER)
    lines: list[str] = []
    for arm in ordered:
        runs = [read_run(root, log) for _, log in sorted(arms[arm])]
        void = sum(r[4] for r in runs)
        passed = sum(1 for r in runs if not r[4] and r[2] == "pass")
        failed = sum(1 for r in runs if not r[4] and r[2] != "pass")
        lines.append(f"arm={arm} runs={len(runs)} void={void} pass={passed} fail={failed}")
        lines.extend(f"run={r[0]} final={r[1]} todo={r[2]} reason={r[3]}" for r in runs)
    return lines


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
