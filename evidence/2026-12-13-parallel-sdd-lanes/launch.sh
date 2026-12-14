#!/usr/bin/env bash
# launch.sh <lanes|regression> <pin> <count> [<first-index>]: runs <count>
# quorum sessions of one arm one after another in the foreground, each writing
# logs/<arm>-<index>.log (the root, its pin, the Claude Code version, the
# start time, then quorum's own output with its run-id: line). The lanes arm
# runs scenarios/sdd-parallel-lanes; the regression arm runs
# scenarios/sdd-todo-list-mirrors-plan. Sequential on purpose: no background
# children, no pid to wait on after it could have been reused.
# SUPERPOWERS_ROOT must be set, clean, and at <pin> (a sha prefix); otherwise
# the script exits 2, naming why. It is read at start and again before every
# session: Claude loads the plugin from it live, so a changed checkout would
# run other code under the original pin. On drift (dirty tree or moved HEAD)
# it prints one line naming the run, writes no log for that index, starts
# nothing further, and exits 3. After each session it appends
# "post-pin: <sha> clean=<yes|no>" from a fresh read, then exits 3 at once
# when that read is unreadable, dirty, or at another sha.
# Test seams: LAUNCH_QUORUM is the quorum command (default "bun run quorum"),
# LAUNCH_LOG_DIR the log directory (default logs/ beside this script).
set -uo pipefail
arm="${1:-}"; pin="${2:-}"; count="${3:-}"; first="${4:-1}"
case "$arm" in
  lanes) scen=scenarios/sdd-parallel-lanes ;;
  regression) scen=scenarios/sdd-todo-list-mirrors-plan ;;
  *) echo "arm must be lanes or regression" >&2; exit 2 ;;
esac
case "$pin" in ''|*[!0-9a-f]*) echo "pin must be a lowercase hex sha prefix, got '$pin'" >&2; exit 2 ;; esac
for n in "$count" "$first"; do
  case "$n" in ''|*[!0-9]*|0*) echo "count and first-index must be positive integers without leading zeros, got '$n'" >&2; exit 2 ;; esac
done
[ -n "${SUPERPOWERS_ROOT:-}" ] || { echo "refused: set SUPERPOWERS_ROOT to the root at $pin" >&2; exit 2; }
# Sets cur_sha and cur_clean (yes|no) from a fresh read of SUPERPOWERS_ROOT;
# returns 1 when git cannot be read.
read_root() {
  local st
  st="$(git -C "$SUPERPOWERS_ROOT" status --porcelain --untracked-files=all 2>&1)" || return 1
  cur_sha="$(git -C "$SUPERPOWERS_ROOT" rev-parse HEAD 2>/dev/null)" || return 1
  if [ -z "$st" ]; then cur_clean=yes; else cur_clean=no; fi
}
read_root || { echo "refused: cannot read git state of $SUPERPOWERS_ROOT" >&2; exit 2; }
[ "$cur_clean" = yes ] || { echo "refused: $SUPERPOWERS_ROOT has uncommitted changes" >&2; exit 2; }
head_sha="$cur_sha"
case "$head_sha" in "$pin"*) ;; *) echo "refused: $arm needs HEAD $pin, found $head_sha" >&2; exit 2 ;; esac
E="$(cd "$(dirname "$0")" && pwd)"; EV="$(cd "$E/../.." && pwd)"
logs="${LAUNCH_LOG_DIR:-$E/logs}"
mkdir -p "$logs"
cd "$EV" || exit 1
# Check every target first so a collision cannot leave earlier runs done and
# later ones unstarted.
for i in $(seq "$first" $((first + count - 1))); do
  [ ! -e "$logs/$arm-$i.log" ] || { echo "log exists: $logs/$arm-$i.log; nothing was launched" >&2; exit 1; }
done
for i in $(seq "$first" $((first + count - 1))); do
  log="$logs/$arm-$i.log"
  if ! read_root; then echo "drift before $arm-$i: cannot read git state of $SUPERPOWERS_ROOT" >&2; exit 3; fi
  if [ "$cur_clean" != yes ]; then echo "drift before $arm-$i: $SUPERPOWERS_ROOT has uncommitted changes" >&2; exit 3; fi
  if [ "$cur_sha" != "$head_sha" ]; then echo "drift before $arm-$i: HEAD moved from $head_sha to $cur_sha" >&2; exit 3; fi
  { echo "root: $SUPERPOWERS_ROOT"; echo "pin: $cur_sha"; echo "claude: $(claude --version 2>&1)"; echo "started: $(date -u +%Y-%m-%dT%H:%M:%SZ)"; } > "$log"
  # shellcheck disable=SC2086  # the seam is a command with arguments
  ${LAUNCH_QUORUM:-bun run quorum} run "$scen" --coding-agent claude-auto >> "$log" 2>&1
  rc=$?
  if read_root; then echo "post-pin: $cur_sha clean=$cur_clean" >> "$log"; else cur_clean=no; echo "post-pin: unreadable clean=no" >> "$log"; fi
  echo "run $arm-$i exit $rc"
  # Drift during the session (including the last one) must not exit 0.
  if [ "$cur_clean" != yes ] || [ "$cur_sha" != "$head_sha" ]; then
    echo "drift during $arm-$i: $SUPERPOWERS_ROOT changed from $head_sha during the run" >&2
    exit 3
  fi
done
echo "done: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
