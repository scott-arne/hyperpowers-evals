"""Attempt-3 brainstorming runs per arm: passes, communication loads, asking.md reads, chat text before the widget."""
import json, re, glob
LOGS = "/Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-11-19-usability/logs"
WS = "/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces"
for arm in ("control", "treatment"):
    c = dict(pass_=0, comm=0, comm_pass=0, nocomm_pass=0, ask=0, text=0, text_pass=0)
    for p in range(1, 21):
        log = open(f"{LOGS}/{arm}-brainstorming-decision-brief-precedes-selector-p{p}.log").read()
        rid = re.search(r"^run-id: (\S+)", log, re.M).group(1)
        final = re.search(r"^final\s+(\S+)", log, re.M).group(1)
        t = glob.glob(f"{WS}/{rid}/home/.claude/projects/*/*.jsonl")[0]
        comm = ask = 0; text_before = 0; calls = 0
        for line in open(t):
            d = json.loads(line); m = d.get("message") or {}
            if m.get("role") != "assistant" or not isinstance(m.get("content"), list): continue
            for b in m["content"]:
                if b.get("type") == "tool_use":
                    if b["name"] == "Skill" and "communication" in b["input"].get("skill", ""): comm = 1
                    if "asking.md" in json.dumps(b["input"]): ask = 1
                    if b["name"] == "AskUserQuestion": calls += 1
                if b.get("type") == "text" and calls == 0: text_before += len(b["text"].split())
        passed = final == "pass"; text = text_before > 50
        c["pass_"] += passed; c["comm"] += comm; c["comm_pass"] += comm and passed
        c["nocomm_pass"] += (not comm) and passed; c["ask"] += ask; c["text"] += text; c["text_pass"] += text and passed
    print(arm, c)
