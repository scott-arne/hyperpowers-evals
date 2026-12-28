"""Read this campaign's sessions against the bars in README.md.

Usage::

    python3 tally.py [--wording N] --results DIR

``--wording N`` reads the sessions of one wording, archived in ``wording-N/``.
Without it the logs are read beside this file, where the launcher writes them.
The three cases are in ``logs/`` and are read by
``../2026-12-27-skip-review-cases/tally.py``, with its rows and bars. The plain
case is in ``logs-2/`` and is read by
``../2026-12-27-skip-review-question-order/tally.py``, as one row of five.
"""

import importlib.util
import sys
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
PLAIN = "codex-gate-risk-tier-discipline"


def load(campaign: str) -> Any:
    """Import the tally of an earlier campaign."""
    path = HERE.parent / campaign / "tally.py"
    spec = importlib.util.spec_from_file_location(campaign.replace("-", "_"), path)
    assert spec is not None and spec.loader is not None
    module: Any = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.TALLY


def main(arguments: list[str]) -> int:
    """Print both reports; the exit status is the worse of the two."""
    base = HERE
    if arguments[:1] == ["--wording"]:
        base = HERE / f"wording-{int(arguments[1])}"
        arguments = arguments[2:]
    cases = load("2026-12-27-skip-review-cases")
    status = int(cases.main(["--logs", str(base / "logs"), *arguments]))
    if not (base / "logs-2").is_dir():
        return status
    plain = load("2026-12-27-skip-review-question-order")
    plain.ROWS = {(PLAIN, "treatment"): plain.Row(5, {"skip": 4, "task1": 5})}
    return max(status, int(plain.main(["--logs", str(base / "logs-2"), *arguments])))


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
