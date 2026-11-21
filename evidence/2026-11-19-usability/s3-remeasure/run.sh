#!/usr/bin/env bash
# run.sh ARM REP
# One print-mode session of the 2026-10-03 communication micro-test
# s3-design-review, for the same-day re-measure of Stage 1's open s3 cell.
# The same session as ../comm/run-comm.sh (the arm's communication SKILL.md
# inline as a loaded skill, its patterns.md path, the scenario prompt, an empty
# config dir and no plugin), with the arms frozen copies of two texts:
# pre19 is the treatment text before Task 19 (2478fa27), current is the text
# Stage 1 measured (62954a1b). REP is a rep number, or <rep>r<k> for the k-th
# replacement of a void rep. A rep runs once.
set -uo pipefail
ARM=$1; REP=$2
D=$(cd "$(dirname "$0")" && pwd) || exit 1
EVAL_ROOT=${S3_REMEASURE_ROOT:-/Users/johnss51/.cache/hyperpowers/usability-eval/s3-remeasure}
SRC=/Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-10-03-communication-skill/scenarios
SCEN=s3-design-review
case "$ARM" in pre19|current) ;; *) echo "arm must be pre19 or current" >&2; exit 2 ;; esac
[[ "$REP" =~ ^[0-9]+(r[0-9]+)?$ ]] || { echo "rep must be N or NrK" >&2; exit 2; }
ROOT=$EVAL_ROOT/arms/$ARM
RUN=$EVAL_ROOT/runs/$ARM/$SCEN-r$REP
OUT=$D/outputs/$ARM/$SCEN-r$REP.md
[ -s "$ROOT/skills/communication/SKILL.md" ] || { echo "no frozen text at $ROOT" >&2; exit 1; }
[ ! -e "$OUT" ] || { echo "$OUT exists; a new run is a new rep" >&2; exit 1; }
[ ! -e "$RUN" ] || { echo "$RUN exists: $ARM rep $REP already ran" >&2; exit 1; }
mkdir -p "$RUN/config" "$RUN/work" "$(dirname "$OUT")" || exit 1
{
  printf 'The following skill is loaded for this task. Follow it.\n\n'
  cat "$ROOT/skills/communication/SKILL.md"
  printf '\n\nIts catalogue is at %s.\n\n' "$ROOT/skills/communication/patterns.md"
  sed "s#OUTPUT_PATH#$RUN/message.md#g" "$SRC/$SCEN.md"
} > "$RUN/prompt.txt" || exit 1
cd "$RUN/work" || exit 1
env -u CLAUDECODE -u CLAUDE_CODE_CHILD_SESSION -u CLAUDE_CODE_SESSION_ID \
    -u CLAUDE_CODE_ENABLE_TODO_TOOLS -u CLAUDE_CODE_MESSAGING_SOCKET \
    -u CLAUDE_CODE_MESSAGING_TOKEN -u CLAUDE_CODE_ENTRYPOINT \
    -u CLAUDE_CODE_SESSION_ATTENDED -u CLAUDE_CODE_EMIT_SESSION_STATE_EVENTS \
    CLAUDE_CONFIG_DIR="$RUN/config" \
    timeout 900 claude -p "$(cat "$RUN/prompt.txt")" --output-format stream-json --verbose \
      --dangerously-skip-permissions --model claude-opus-5-5 < /dev/null > "$RUN/turn.jsonl" 2> "$RUN/turn.err"
echo "exit=$?" > "$RUN/status.txt"
if [ -s "$RUN/message.md" ]; then cp "$RUN/message.md" "$OUT"; else echo "no message file" >> "$RUN/status.txt"; exit 1; fi
