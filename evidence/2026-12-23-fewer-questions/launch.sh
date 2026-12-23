#!/usr/bin/env bash
# launch.sh <jobs-file> <parallel>: runs the quorum sessions a jobs file lists,
# one "<arm> <scenario> <index>" per line, <parallel> at a time, and waits for
# all of them. Each session writes logs/<arm>.<scenario>.<index>.log: the arm's
# root and commit, the evals commit, the Claude Code version, quorum's output,
# then both commits again. Arms are the fixed clones $ARMS/control and
# $ARMS/treatment. A dirty or unreadable checkout, or an existing log, refuses
# that session; tally.py voids a session whose commits moved. LOGS overrides the
# log directory (the smoke sessions use logs-smoke/).
set -uo pipefail
E="$(cd "$(dirname "$0")" && pwd)"; EV="$(cd "$E/../.." && pwd)"
ARMS="${ARMS:-$HOME/.cache/hyperpowers/fewer-questions-campaign}"
pins() {
  echo "$1-pin: $(git -C "$ARMS/$2" rev-parse HEAD) clean=$([ -z "$(git -C "$ARMS/$2" status --porcelain 2>&1)" ] && echo yes || echo no)"
  echo "$1-evals: $(git -C "$EV" rev-parse HEAD) clean=$([ -z "$(git -C "$EV" status --porcelain -- . ':(exclude)evidence/' 2>&1)" ] && echo yes || echo no)"
}
if [ "${1:-}" = --one ]; then
  arm="$2" scen="$3" i="$4" log="${LOGS:-$E/logs}/$2.$3.$4.log"
  [ ! -e "$log" ] || { echo "refused $arm $scen $i: log exists"; exit 1; }
  before="$(pins pre "$arm")"
  case "$before" in *clean=no*) echo "refused $arm $scen $i: dirty checkout"; exit 1 ;; esac
  { echo "root: $ARMS/$arm"; echo "$before"; echo "claude: $(claude --version 2>&1)"; echo "started: $(date -u +%FT%TZ)"; } > "$log"
  cd "$EV" || exit 1
  SUPERPOWERS_ROOT="$ARMS/$arm" bun run quorum run "scenarios/$scen" --coding-agent claude-auto >> "$log" 2>&1
  rc=$?
  { pins post "$arm"; echo "ended: $(date -u +%FT%TZ)"; } >> "$log"
  echo "$arm $scen $i exit $rc"
  exit 0
fi
[ -f "${1:-}" ] && [ "${2:-0}" -gt 0 ] || { echo "usage: launch.sh <jobs-file> <parallel>" >&2; exit 2; }
mkdir -p "${LOGS:-$E/logs}"
xargs -P "$2" -n 3 bash "$E/launch.sh" --one < "$1"
