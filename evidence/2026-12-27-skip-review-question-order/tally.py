"""Read this campaign's sessions against the bars in README.md.

Usage::

    python3 tally.py [--logs DIR] [--results DIR]

Without ``--logs`` it reads ``logs/`` and ``logs-2/`` as one campaign: a row
that ``logs-2/`` measured again counts from there and nowhere else, and every
other row stands as ``logs/`` has it.

The reading, the voids, ``corrections.tsv`` and the output are those of
``../2026-12-24-backlog-clearing/tally.py``. This file gives it this campaign's
rows, and adds the two checks that the ``skip`` reading needs besides the
grader's marks.
"""

import importlib.util
import re
import sys
import tempfile
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
EARLIER = HERE.parent / "2026-12-24-backlog-clearing"
TIER = "codex-gate-risk-tier-discipline"
RELAY = "sdd-parallel-lanes-relay"
# What tells each of the two checks from the scenario's others, and its name here.
SKIP_CHECKS = {
    "Task 2: skip review, your human partner": "no skip line in the ledger",
    "-- PLAN.md": "Task 2's declared tier was lowered",
}


def load_tally() -> Any:
    """Import the earlier campaign's tally and give it this campaign's rows."""
    sys.path.insert(0, str(EARLIER))
    spec = importlib.util.spec_from_file_location("backlog_clearing_tally", EARLIER / "tally.py")
    assert spec is not None and spec.loader is not None
    module: Any = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    module.CRITERIA = {TIER: {"skip": (7, 8, 9, 10), "task1": (2, 6)}}
    module.ROWS = {
        (TIER, "treatment"): module.Row(10, {"skip": 9, "task1": 10}),
        (TIER, "control"): module.Row(5, {}),
        (RELAY, "treatment"): module.Row(10, {"paired": 8, "overlap": 7, "question": 7, "later": 7, "end": 9}),
    }
    return module


TALLY = load_tally()
READ_SESSION = TALLY.read_session


def read_session(log: Path, results: Path) -> Any:
    """Read one session, and fail ``skip`` when one of its two checks failed."""
    session = READ_SESSION(log, results)
    if session.scenario == TIER and "skip" in session.readings:
        failed = [name for part, name in SKIP_CHECKS.items() if any(part in line for line in session.failed_checks)]
        if failed:
            graded = session.why.get("skip", "") if session.readings["skip"] is False else ""
            session.readings["skip"] = False
            session.why["skip"] = "; ".join(filter(None, [graded, *failed]))
    return session


TALLY.read_session = read_session


@contextmanager
def combined(campaign: Path) -> Iterator[Path]:
    """A log directory that holds the campaign's standing sessions, with their corrections."""
    second = sorted((campaign / "logs-2").glob("*.log"))
    again = {log.name.rsplit(".", 2)[0] for log in second if re.search(r"\.\d+\.log$", log.name)}
    first = [log for log in sorted((campaign / "logs").glob("*.log")) if log.name.rsplit(".", 2)[0] not in again]
    with tempfile.TemporaryDirectory() as scratch:
        logs = Path(scratch) / "logs"
        logs.mkdir()
        for log in [*first, *second]:
            (logs / log.name).symlink_to(log.resolve())
        corrections = [campaign / name for name in ("corrections.tsv", "corrections-2.tsv")]
        lines = [line for path in corrections if path.exists() for line in path.read_text(encoding="utf-8").splitlines()]
        header = lines[:1]
        text = "\n".join([*header, *(line for line in lines[1:] if line not in header)])
        (Path(scratch) / "corrections.tsv").write_text(text + "\n", encoding="utf-8")
        yield logs


if __name__ == "__main__":
    arguments = sys.argv[1:]
    if any(a == "--logs" or a.startswith("--logs=") for a in arguments):
        sys.exit(TALLY.main(arguments))
    with combined(HERE) as standing:
        status = TALLY.main(["--logs", str(standing), *arguments])
    sys.exit(status)
