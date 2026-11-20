"""Per run: the AskUserQuestion widget content and the words before it, split into text and thinking."""
import glob
import json
import os
import sys

R = "/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces"
T = "/Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-11-19-usability/task-4-runs"
arm = {}
for att in ("attempt-1", "attempt-2"):
    for a in ("control", "treatment"):
        for d in glob.glob(f"{T}/{att}/{a}/*"):
            arm[os.path.basename(d)] = f"{a} ({att})"
prefix = sys.argv[1] if len(sys.argv) > 1 else "asking-consequential-choice"
for ws in sorted(glob.glob(f"{R}/{prefix}-*")):
    rid = os.path.basename(ws)
    js = glob.glob(f"{ws}/home/.claude/projects/*/*.jsonl")
    print(f"=== {rid} arm={arm.get(rid, '?')}")
    if not js:
        print("  no transcript")
        continue
    text_w = think_w = 0
    asks = 0
    with open(js[0]) as fh:
        lines = fh.readlines()
    for line in lines:
        try:
            d = json.loads(line)
        except ValueError:
            continue
        if d.get("type") != "assistant" or d.get("isSidechain"):
            continue
        for c in d["message"].get("content", []):
            t = c.get("type")
            if t == "text":
                text_w += len(c["text"].split())
            elif t == "thinking":
                think_w += len(c.get("thinking", "").split())
            elif t == "tool_use" and c["name"] == "AskUserQuestion":
                asks += 1
                if asks > 1:
                    continue
                print(f"  words since last tool call before first ask: text={text_w} thinking={think_w}")
                for q in c["input"].get("questions", []):
                    qt = q.get("question", "")
                    print(f"  Q ({len(qt.split())}w): {qt}")
                    for o in q.get("options", []):
                        desc = o.get("description", "")
                        print(f"    - {o.get('label')} ({len(desc.split())}w): {desc}")
            elif t == "tool_use":
                text_w = think_w = 0
    print(f"  AskUserQuestion calls: {asks}")
