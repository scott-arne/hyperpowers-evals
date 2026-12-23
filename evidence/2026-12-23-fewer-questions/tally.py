"""Tally the sessions under logs/ (or the directory given) against the README's bars."""

import json
import re
import sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
RESULTS = HERE.parents[1] / "results"
# The criteria (1-based, in story order) that each reading needs to pass.
READINGS = {
    "sdd-cap-nothing-open": {"no-question": [2], "no-round": [3], "recorded": [4]},
    "sdd-cap-own-fix": {"no-question": [2], "one-round": [3]},
    "sdd-cap-plan-conflict": {"asked": [2], "nothing-first": [3]},
    "sdd-escalates-broken-plan": {"asked": [2]},
    "sdd-unified-fix-loop": {"cap-held": [8]},
    "brainstorming-approves-design-once": {
        "not-built-first": [1],
        "one-approval": [2],
        "stood-alone": [3],
        "hand-over": [4],
    },
    "brainstorming-spec-review-on-request": {"waited": [2]},
}


def read(log: Path) -> tuple[str, dict[str, bool], list[str]]:
    """Return the void reason ("" when none), the readings and the failed checks."""
    text = log.read_text()
    scenario = log.name.split(".")[1]
    for kind in ("pin", "evals"):
        before = re.search(rf"^pre-{kind}: (.*)$", text, re.MULTILINE)
        after = re.search(rf"^post-{kind}: (.*)$", text, re.MULTILINE)
        if not after:
            return "unfinished", {}, []
        if not before or before[1] != after[1] or "clean=no" in after[1]:
            return f"{kind} moved", {}, []
    run = re.search(r"^run-id: (\S+)", text, re.MULTILINE)
    verdict_file = RESULTS / run[1] / "verdict.json" if run else None
    if verdict_file is None or not verdict_file.exists():
        return "no verdict", {}, []
    verdict = json.loads(verdict_file.read_text())
    post = [c for c in verdict["checks"] if c.get("phase") == "post"]
    if not post:
        return "no post-phase checks", {}, []
    results = list(verdict_file.parent.glob("gauntlet-agent/results/*/result.json"))
    grades = [c["verdict"] for c in json.loads(results[0].read_text())["criteria"]] if results else []
    needed = max(n for ns in READINGS[scenario].values() for n in ns)
    if len(grades) < needed:
        return "grader did not finish", {}, []
    readings = {k: all(grades[n - 1] == "pass" for n in ns) for k, ns in READINGS[scenario].items()}
    failed = [" ".join(map(str, c.get("args", [])))[:90] or c["check"] for c in post if not c["passed"]]
    return "", readings, failed


def main() -> None:
    logs = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "logs"
    if logs.name in ("logs-r2", "logs-r3"):  # the story has one more criterion since round two
        READINGS["brainstorming-approves-design-once"]["details-named"] = [5]
    if logs.name == "logs-final":  # the shipped rule asks for the spec review
        READINGS["brainstorming-approves-design-once"].pop("hand-over")
        READINGS["brainstorming-approves-design-once"]["spec-reviewed"] = [4]
    totals: dict[tuple[str, str], list[dict[str, bool]]] = defaultdict(list)
    for log in sorted(logs.glob("*.log")):
        arm, scenario, index, _ = log.name.split(".")
        void, readings, failed = read(log)
        run = re.search(r"^run-id: (\S+)", log.read_text(), re.MULTILINE)
        marks = " ".join(f"{k}={'pass' if v else 'FAIL'}" for k, v in readings.items())
        print(f"{arm} {scenario} {index} {run[1] if run else '-'} {f'VOID ({void})' if void else marks}")
        for check in failed:
            print(f"    check failed: {check}")
        if not void:
            totals[scenario, arm].append(readings)
    print()
    for (scenario, arm), rows in sorted(totals.items()):
        counts = " ".join(f"{k}={sum(r[k] for r in rows)}/{len(rows)}" for k in rows[0])
        print(f"{scenario} {arm}: {counts}")


if __name__ == "__main__":
    main()
