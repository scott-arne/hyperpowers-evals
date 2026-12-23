"""Write every logged session's grades, with the grader's evidence, to grades.jsonl."""

import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
RESULTS = HERE.parents[1] / "results"

rows = []
for log in sorted(HERE.glob("logs*/*.log")):
    run = re.search(r"^run-id: (\S+)", log.read_text(), re.MULTILINE)
    if not run:
        continue
    arm, scenario, index, _ = log.name.split(".")
    record = {"round": log.parent.name, "arm": arm, "scenario": scenario, "index": index, "run": run[1]}
    verdict = RESULTS / run[1] / "verdict.json"
    if verdict.exists():
        data = json.loads(verdict.read_text())
        record["final"] = data["final"]
        record["failed_checks"] = [c.get("args") for c in data["checks"] if not c["passed"]]
    for result in (RESULTS / run[1]).glob("gauntlet-agent/results/*/result.json"):
        record["criteria"] = json.loads(result.read_text())["criteria"]
    rows.append(json.dumps(record))
(HERE / "grades.jsonl").write_text("\n".join(rows) + "\n")
print(len(rows), "sessions")
