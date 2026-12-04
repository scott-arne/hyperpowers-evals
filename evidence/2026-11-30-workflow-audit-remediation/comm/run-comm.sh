#!/usr/bin/env bash
# run-comm.sh ARM SCENARIO REP
# One print-mode session of the 2026-10-03 communication micro-test for the 2026-11-30 workflow audit remediation campaign: the arm's
# skills/communication/SKILL.md inline as a loaded skill, then the scenario
# prompt with OUTPUT_PATH replaced by this run's message file. An empty
# config dir and no plugin, so only the inline text is in play. REP is a rep
# number, or <rep>r<k> for the k-th replacement of a void rep. A rep runs
# once: its run directory is the record of a void, so it is never cleared for
# a second try.
set -uo pipefail
ARM=$1; SCEN=$2; REP=$3
E=$(cd "$(dirname "$0")/.." && pwd) || exit 1
# The arms and the scratch runs; USABILITY_EVAL_ROOT replaces it (the tests' seam).
EVAL_ROOT=${USABILITY_EVAL_ROOT:-/Users/johnss51/.cache/hyperpowers/audit-eval}
SRC=/Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-10-03-communication-skill/scenarios
case "$ARM" in control|treatment) ;; *) echo "arm must be control or treatment" >&2; exit 2 ;; esac
case "$SCEN" in s1-report|s2-reply|s3-design-review) ;; *) echo "scenario must be s1-report, s2-reply or s3-design-review" >&2; exit 2 ;; esac
[[ "$REP" =~ ^[0-9]+(r[0-9]+)?$ ]] || { echo "rep must be N or NrK" >&2; exit 2; }
ROOT=$EVAL_ROOT/arms/$ARM
RUN=$EVAL_ROOT/comm/runs/$ARM/$SCEN-r$REP
OUT=$E/comm-runs/$ARM/$SCEN-r$REP.md
[ ! -e "$OUT" ] || { echo "$OUT exists; a new run is a new rep" >&2; exit 1; }
[ ! -e "$RUN" ] || { echo "$RUN exists: $ARM $SCEN rep $REP already ran. Re-run a void as the next ${REP}r<k>, listed in comm/replacements.tsv before it runs (campaign.sh does both)." >&2; exit 1; }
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
rc=$?
echo "exit=$rc" > "$RUN/status.txt"
# A failed or timed-out session may leave a partial message; publish only a clean exit.
if [ "$rc" -ne 0 ]; then printf 'claude exited %s\nno message file\n' "$rc" >> "$RUN/status.txt"; exit 1; fi
if [ -s "$RUN/message.md" ]; then cp "$RUN/message.md" "$OUT"; else echo "no message file" >> "$RUN/status.txt"; exit 1; fi
