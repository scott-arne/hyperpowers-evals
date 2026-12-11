#!/usr/bin/env bash
# launch.sh <control|treatment> <count> [<first-index>]: runs <count> quorum
# sessions of scenarios/sdd-todo-list-mirrors-plan one after another in the
# foreground, each writing logs/<arm>-<index>.log (the root, its pin, the
# Claude Code version, the start time, then quorum's own output with its
# run-id: line). Sequential on purpose: no background children, no pid to
# wait on after it could have been reused. Exits 2 on a refusal, naming why.
set -uo pipefail
arm="${1:-}"; count="${2:-}"; first="${3:-1}"
CONTROL_PIN=b8e5f5db
scen=scenarios/sdd-todo-list-mirrors-plan
case "$arm" in control|treatment) ;; *) echo "arm must be control or treatment" >&2; exit 2 ;; esac
for n in "$count" "$first"; do
  case "$n" in ''|*[!0-9]*|0*) echo "count and first-index must be positive integers without leading zeros, got '$n'" >&2; exit 2 ;; esac
done
[ -n "${SUPERPOWERS_ROOT:-}" ] || { echo "refused: set SUPERPOWERS_ROOT to the $arm root" >&2; exit 2; }
dirty="$(git -C "$SUPERPOWERS_ROOT" status --porcelain 2>&1)" || { echo "refused: cannot read git status of $SUPERPOWERS_ROOT" >&2; exit 2; }
[ -z "$dirty" ] || { echo "refused: $SUPERPOWERS_ROOT has uncommitted changes" >&2; exit 2; }
head_sha="$(git -C "$SUPERPOWERS_ROOT" rev-parse HEAD 2>/dev/null)" || { echo "refused: cannot read HEAD of $SUPERPOWERS_ROOT" >&2; exit 2; }
if [ "$arm" = control ]; then
  case "$head_sha" in "$CONTROL_PIN"*) ;; *) echo "refused: control needs HEAD $CONTROL_PIN (v6.24.2), found $head_sha" >&2; exit 2 ;; esac
fi
E="$(cd "$(dirname "$0")" && pwd)"; EV="$(cd "$E/../.." && pwd)"
mkdir -p "$E/logs"
cd "$EV" || exit 1
# Check every target first so a collision cannot leave earlier runs done and
# later ones unstarted.
for i in $(seq "$first" $((first + count - 1))); do
  [ ! -e "$E/logs/$arm-$i.log" ] || { echo "log exists: $E/logs/$arm-$i.log; nothing was launched" >&2; exit 1; }
done
for i in $(seq "$first" $((first + count - 1))); do
  log="$E/logs/$arm-$i.log"
  { echo "root: $SUPERPOWERS_ROOT"; echo "pin: $head_sha"; echo "claude: $(claude --version 2>&1)"; echo "started: $(date -u +%Y-%m-%dT%H:%M:%SZ)"; } > "$log"
  bun run quorum run "$scen" --coding-agent claude-auto >> "$log" 2>&1
  echo "run $arm-$i exit $?"
done
echo "done: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
