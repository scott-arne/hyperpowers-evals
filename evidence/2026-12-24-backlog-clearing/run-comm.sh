#!/usr/bin/env bash
# run-comm.sh <arm> <index>: one print-mode session of the s1-report prompt
# (evidence/2026-10-03-communication-skill/scenarios/s1-report.md) with the
# arm's communication skill inline as a loaded skill, as in the 2026-11-30
# campaign's comm/run-comm.sh. launch.sh calls it, which checks the clones,
# validates both arguments, drops the host's Claude variables and logs what
# this prints. The session has an empty config directory and no plugin, so only
# the inline text is in play. The model is the one quorum gives claude-auto on
# this host, printed as "model: <id>". Publishes comm/<arm>.s1-report.<index>.md
# and prints "message: <that path>"; a session that failed, wrote nothing or has
# no known model prints "no message: <why>" and exits 1. The session's own files
# stay under CAMPAIGN_DIR/comm-runs/.
set -uo pipefail
arm="$1" name="$1.s1-report.$2"
E="$(cd "$(dirname "$0")" && pwd)"
skill="$CAMPAIGN_DIR/$arm/skills/communication"
out="comm${ROUND:+-$ROUND}/$name.md"
none() { echo "no message: $1"; exit 1; }
[ ! -e "$E/$out" ] || none "$out exists"
mkdir -p "$CAMPAIGN_DIR/comm-runs" "$E/$(dirname "$out")" || none "cannot make the directories"
run="$(mktemp -d "$CAMPAIGN_DIR/comm-runs/$name.XXXXXX")" || none "cannot make the run directory"
mkdir "$run/config" "$run/work" || none "cannot make the run directory"
echo "run-dir: $run"
# Asked of quorum's own code, so this row runs on the model of every other row.
model="$(cd "$E/../.." && bun -e '
  try {
    const { resolveClaudeAutoModel } = await import("./src/agents/index.ts");
    console.log(resolveClaudeAutoModel());
  } catch (err) {
    console.log(err.message);
    process.exit(1);
  }')" && [ -n "$model" ] || none "no model: ${model:-bun gave no answer}"
echo "model: $model"
{
  printf 'The following skill is loaded for this task. Follow it.\n\n'
  cat "$skill/SKILL.md"
  printf '\n\nIts catalogue is at %s.\n\n' "$skill/patterns.md"
  sed "s#OUTPUT_PATH#$run/message.md#g" "$E/../2026-10-03-communication-skill/scenarios/s1-report.md"
} > "$run/prompt.txt" || none "cannot write the prompt"
# Claude Code reads the instruction files of every directory above its working
# directory, so without these the host's own ~/.claude/CLAUDE.md is in play too
# (it was in the earlier campaigns). The list is quorum's, in src/agents/index.ts.
python3 - "$run/work" > "$run/config/settings.json" <<'PY' || none "cannot write the settings"
import json, pathlib, sys
names = ("CLAUDE.md", "CLAUDE.local.md", ".claude/CLAUDE.md", ".claude/rules/**", "AGENTS.md", ".claude/AGENTS.md")
print(json.dumps({"claudeMdExcludes": [str(d / n) for d in pathlib.Path(sys.argv[1]).parents for n in names]}))
PY
cd "$run/work" || none "cannot enter the work directory"
# From the job table, not a saved pid: a reused pid is never signalled.
stop() { local pid; for pid in $(jobs -pr); do kill -TERM "$pid"; done; wait; exit 143; }
trap stop TERM
CLAUDE_CONFIG_DIR="$run/config" DISABLE_AUTOUPDATER=1 \
  timeout 900 claude -p "$(cat "$run/prompt.txt")" --output-format stream-json --verbose \
    --dangerously-skip-permissions --model "$model" < /dev/null > "$run/turn.jsonl" 2> "$run/turn.err" &
wait "$!"; rc=$?
# A failed or timed-out session may leave half a message.
[ "$rc" -eq 0 ] || none "claude exited $rc"
[ -s "$run/message.md" ] || none "the session wrote none"
cp "$run/message.md" "$E/$out" || none "cannot publish it"
echo "message: $out"
