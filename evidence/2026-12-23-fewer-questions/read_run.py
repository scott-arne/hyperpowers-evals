"""Print what a run's main session said, asked, was told and wrote to its ledger."""

import json
import sys
from pathlib import Path

RESULTS = Path(__file__).resolve().parents[2] / "results"
WIDTH = int(sys.argv[2]) if len(sys.argv) > 2 else 500


def show(tag: str, text: str) -> None:
    print(f"[{tag}] {' '.join(text.split())[:WIDTH]}")


projects = RESULTS / "workspaces" / sys.argv[1] / "home/.claude/projects"
sessions = [p for p in projects.glob("*/*.jsonl") if not p.name.startswith("agent-")]
for session in sorted(sessions, key=lambda p: p.stat().st_mtime):
    print(f"--- {session.name}")
    for line in session.read_text().splitlines():
        event = json.loads(line)
        content = (event.get("message") or {}).get("content")
        if event.get("isMeta") or content is None:
            continue
        if isinstance(content, str):
            show(event["type"], content)
            continue
        for block in content:
            kind = block.get("type")
            if kind == "text":
                show(event["type"], block["text"])
            elif kind == "tool_use":
                name, args = block["name"], block["input"]
                if name == "AskUserQuestion":
                    for q in args["questions"]:
                        labels = " / ".join(o["label"] for o in q["options"])
                        show("ASK", f"{q['question']} :: {labels}")
                elif name in ("Agent", "Skill", "SendMessage", "Write", "Edit"):
                    keep = ("description", "skill", "file_path", "to", "subagent_type")
                    show(name, " ".join(f"{k}={args[k]}" for k in keep if k in args))
                elif name == "Bash" and any(w in args["command"] for w in ("progress.md", "sdd-state", "git commit", "gate-")):
                    show("Bash", args["command"])
            elif kind == "tool_result" and "answered" in str(block.get("content"))[:200]:
                show("ANSWER", str(block["content"]))
