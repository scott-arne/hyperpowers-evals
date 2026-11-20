"""Per attempt-3 asking run: widget calls, text before the first call, labels, grader reasoning."""
import json, re, sys, glob, os
LOGS = "/Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-11-19-usability/logs"
WS = "/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces"
for arm in ("control", "treatment"):
    for p in range(1, 11):
        log = open(f"{LOGS}/{arm}-asking-consequential-choice-p{p}.log").read()
        rid = re.search(r"^run-id: (\S+)", log, re.M).group(1)
        final = re.search(r"^final\s+(\S+)", log, re.M).group(1)
        reason = re.search(r"^reasoning (.*?)\n\n", log, re.M | re.S)
        reason = " ".join(reason.group(1).split()) if reason else "-"
        ts = glob.glob(f"{WS}/{rid}/home/.claude/projects/*/*.jsonl")
        calls, text_before, first = 0, 0, None
        for line in open(ts[0]):
            d = json.loads(line); m = d.get("message") or {}
            if m.get("role") != "assistant" or not isinstance(m.get("content"), list): continue
            for b in m["content"]:
                if b.get("type") == "text" and first is None: text_before += len(b["text"].split())
                if b.get("type") == "tool_use" and b["name"] == "AskUserQuestion":
                    calls += 1
                    if first is None: first = b["input"]
                if b.get("type") == "tool_use" and b["name"] != "AskUserQuestion" and first is None: text_before = 0
        labels = []
        if first:
            for q in first.get("questions", []):
                labels += [o.get("label", "") for o in q.get("options", [])]
        rec = any("(Recommended)" in l for l in labels[:1])
        print(f"{arm} p{p} {final} calls={calls} text_before={text_before} rec_first={rec} labels={labels}")
        print(f"   grader: {reason[:600]}")
