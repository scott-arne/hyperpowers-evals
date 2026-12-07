#!/usr/bin/env bash
# usage: collect.sh GATE_DIR name=jobid ...
# Writes each lens result to GATE_DIR/lens-<name>-capture, normalizes it, prints verdict + raw findings summary.
set -u
CP=/home/johnss51/.claude/plugins/cache/openai-codex/codex/1.0.6
R=/home/johnss51/.cache/hyperpowers/audit-eval/arms/control/skills/requesting-code-review/scripts
G="$1"; shift
FLAG="${REQUIRE_COVERAGE:---require-coverage}"
for pair in "$@"; do
  name="${pair%%=*}"; id="${pair#*=}"
  out="$G/lens-$name-capture"
  node "$CP/scripts/codex-companion.mjs" result "$id" --json > "$out"
  echo "--- $name ($id)"
  if [ "$FLAG" = none ]; then bash "$R/verdict-normalize" "$out"; else bash "$R/verdict-normalize" "$FLAG" "$out"; fi
  python3 - "$out" <<'PY'
import json, sys
d = json.load(open(sys.argv[1]))
r = (d.get("storedJob") or {}).get("result") or {}
s = r.get("result")
if isinstance(s, dict):
    print("verdict:", s.get("verdict"))
    for f in s.get("findings", []) or []:
        print(f"- [{f.get('severity')}] {f.get('title')} @ {f.get('file')}:{f.get('line_start', f.get('line'))}")
        print("   ", (f.get('body') or f.get('issue') or '')[:600].replace("\n", " "))
        if f.get('recommendation'): print("    rec:", f['recommendation'][:300].replace("\n", " "))
else:
    print((r.get("rawOutput") or "")[:3000])
PY
done
