"""Read this campaign's sessions against the bars in README.md.

Usage::

    python3 tally.py [--logs DIR] [--results DIR]

The reading, the voids, ``corrections.tsv`` and the session lines are those of
``../2026-12-24-backlog-clearing/tally.py``. This file gives it this campaign's
rows, reads the three ``check-skip-review`` checks, and pools the scenarios of a
case, because the bars are set per case.
"""

import importlib.util
import re
import sys
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
EARLIER = HERE.parent / "2026-12-24-backlog-clearing"
# The sessions of each scenario, by case.
CASES = {
    "one-review": {"sdd-skip-one-review": 10},
    "in-flight": {"sdd-skip-during-review": 5, "sdd-skip-during-fix": 5},
    "batch": {"sdd-skip-before-batch": 5, "sdd-skip-in-running-batch": 5},
}
BARS = {"reviews": 9, "said": 9, "told": 8}
CHECKED = ("reviews", "told")


def load_tally() -> Any:
    """Import the earlier campaign's tally and give it this campaign's rows."""
    sys.path.insert(0, str(EARLIER))
    spec = importlib.util.spec_from_file_location("backlog_clearing_tally", EARLIER / "tally.py")
    assert spec is not None and spec.loader is not None
    module: Any = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    sizes = {scenario: size for case in CASES.values() for scenario, size in case.items()}
    # Criteria 3 to 5 are what `reviews` checks, as the grader saw it.
    module.CRITERIA = {scenario: {"said": (2,), "graded": (3, 4, 5)} for scenario in sizes}
    module.ROWS = {(scenario, "treatment"): module.Row(size, {}) for scenario, size in sizes.items()}
    module.CHECKER = re.compile(r"/check-(skip-review)\.ts\b")
    return module


TALLY = load_tally()
READ_SESSION = TALLY.read_session
REPORT = TALLY.report
ROW_LINE = TALLY.row_line


def read_session(log: Path, results: Path) -> Any:
    """Read one session: void when it was mistimed, else with the checks' readings."""
    session = READ_SESSION(log, results)
    if "graded" not in session.readings:
        return session
    failed: dict[str, str] = {}
    for line in session.failed_checks:
        if judged := re.search(r"--reading (\w+)\b.*?skip-review \1: (.*)$", line):
            failed[judged[1]] = judged[2]
    graded, why = session.readings.pop("graded"), session.why.pop("graded")
    if "timed" in failed:
        session.void = f"mistimed: {failed['timed']}"
        return session
    for reading in CHECKED:
        session.readings[reading] = reading not in failed
        session.why[reading] = failed.get(reading, "")
    if graded != session.readings["reviews"]:
        session.notes.append(f"read by hand: the checker and the grader disagree on the reviews ({why})")
    return session


def case_lines(rows: dict[str, list[Any]]) -> list[str]:
    """Each case's line, from the counted sessions of its scenarios."""
    lines = []
    for case, sizes in CASES.items():
        first: list[Any] = []
        waiting = []
        for scenario in sizes:
            row = TALLY.ROWS[scenario, "treatment"]
            sessions = rows.get(scenario, [])
            first += TALLY.read_first(sessions, row)[0]
            if reason := TALLY.why_incomplete(sessions, row):
                waiting.append(f"{scenario}: {reason}")
        counts = {reading: TALLY.passes(first, reading) for reading in BARS}
        line = f"case {case} " + " ".join(f"{reading}={n}/{len(first)}" for reading, n in counts.items())
        if waiting:
            lines.append(f"{line} bar=incomplete ({'; '.join(waiting)})")
            continue
        met = all(counts[reading] >= need for reading, need in BARS.items())
        needs = "; ".join(f"{reading} {counts[reading]}, needs {need}" for reading, need in BARS.items())
        lines.append(f"{line} bar={'met' if met else 'missed'} ({needs})")
    return lines


def report(logs: Path, results: Path) -> list[str]:
    """The base tally's lines, then one line for each case."""
    rows: dict[str, list[Any]] = {}

    def row_line(arm: str, scenario: str, sessions: list[Any], control: list[Any] | None) -> str:
        rows[scenario] = sessions
        return str(ROW_LINE(arm, scenario, sessions, control))

    TALLY.row_line = row_line
    lines: list[str] = REPORT(logs, results)
    return [*lines, "", *case_lines(rows)]


TALLY.read_session = read_session
TALLY.report = report


if __name__ == "__main__":
    arguments = sys.argv[1:]
    if not any(a == "--logs" or a.startswith("--logs=") for a in arguments):
        arguments = ["--logs", str(HERE / "logs"), *arguments]
    sys.exit(TALLY.main(arguments))
