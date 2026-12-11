"""Tally the SDD todo-list campaigns from their launch logs and verdicts.

Usage::

    python3 tally.py <evidence dir>

Each ``logs/<arm>-<index>.log`` names its run on a ``run-id:`` line; the
verdict is ``<root>/results/<run-id>/verdict.json`` where ``<root>`` is two
levels above the evidence directory. A run is void when its verdict has no
post-phase checks (a setup or transport failure) or when no verdict exists.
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
    rid = run_id(log)
    verdict = root / "results" / (rid or "") / "verdict.json"
    if rid is None or not verdict.is_file():
        return (rid or "-", "missing", "missing", "-", True)
    data: dict[str, Any] = json.loads(verdict.read_text())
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
