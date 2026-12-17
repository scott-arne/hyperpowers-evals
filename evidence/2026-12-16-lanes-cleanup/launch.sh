#!/usr/bin/env bash
# launch.sh <lanes|regression> <pin> <evals-pin> <count> [<first-index>]: runs
# <count> quorum sessions of one arm one after another in the foreground, each
# writing logs/<arm>-<index>.log (the root, its pin, the evals pin, the Claude
# Code version, the start time, then quorum's own output with its run-id:
# line). The lanes arm runs scenarios/sdd-parallel-lanes-relay; the regression
# arm runs scenarios/sdd-todo-list-mirrors-plan. Sequential on purpose: one
# child at a time. Each session runs in the background only so that a trap
# can reach it, and is waited on at once. On TERM or INT the trap sends TERM
# to every running background job (the session, when one is running) and
# waits for it, appends "stopped: <TERM|INT>" to the last log written, and
# exits 143; a signal between sessions signals no process. Claude Code stops
# a background task after 2 hours with SIGTERM, so <count> is at most 4.
# SUPERPOWERS_ROOT must be set, clean, and at <pin> (a sha prefix); otherwise
# the script exits 2, naming why. It is read at start and again before every
# session: Claude loads the plugin from it live, so a changed checkout would
# run other code under the original pin. On drift (dirty tree or moved HEAD)
# it prints one line naming the run, writes no log for that index, starts
# nothing further, and exits 3. After each session it appends
# "post-pin: <sha> clean=<yes|no>" from a fresh read, then exits 3 at once
# when that read is unreadable, dirty, or at another sha.
# The evals root (the scenario, helper, checker and tally a run uses) is held
# the same way at <evals-pin>, except that clean allows changes under
# evidence/ that git status lists as untracked: runs write their logs and
# copies there. After each session it appends
# "post-evals-pin: <sha> clean=<yes|no>".
# Test seams: LAUNCH_QUORUM is the quorum command (default "bun run quorum"),
# LAUNCH_LOG_DIR the log directory (default logs/ beside this script),
# LAUNCH_EVALS_ROOT the evals root (default two levels above this script).
set -uo pipefail
arm="${1:-}"; pin="${2:-}"; evals_pin="${3:-}"; count="${4:-}"; first="${5:-1}"
case "$arm" in
  lanes) scen=scenarios/sdd-parallel-lanes-relay ;;
  regression) scen=scenarios/sdd-todo-list-mirrors-plan ;;
  *) echo "arm must be lanes or regression" >&2; exit 2 ;;
esac
for p in "$pin" "$evals_pin"; do
  case "$p" in ''|*[!0-9a-f]*) echo "pin and evals-pin must be lowercase hex sha prefixes, got '$p'" >&2; exit 2 ;; esac
done
for n in "$count" "$first"; do
  case "$n" in ''|*[!0-9]*|0*) echo "count and first-index must be positive integers without leading zeros, got '$n'" >&2; exit 2 ;; esac
done
[ "$count" -le 4 ] || { echo "count must be at most 4 (Claude Code stops a background task after 2 hours)" >&2; exit 2; }
[ -n "${SUPERPOWERS_ROOT:-}" ] || { echo "refused: set SUPERPOWERS_ROOT to the root at $pin" >&2; exit 2; }
# Sets cur_sha and cur_clean (yes|no) from a fresh read of SUPERPOWERS_ROOT;
# returns 1 when git cannot be read. git's stderr is dropped, not captured, so
# a warning cannot read as a dirty tree.
read_root() {
  local st
  st="$(git -C "$SUPERPOWERS_ROOT" status --porcelain --untracked-files=all 2>/dev/null)" || return 1
  cur_sha="$(git -C "$SUPERPOWERS_ROOT" rev-parse HEAD 2>/dev/null)" || return 1
  if [ -z "$st" ]; then cur_clean=yes; else cur_clean=no; fi
}
# Sets ev_sha and ev_clean (yes|no) from a fresh read of the evals root EV:
# clean when git status lists nothing outside evidence/ and no tracked file
# under evidence/ differs from HEAD. Returns 1 when git cannot be read; stderr
# is dropped as in read_root.
read_evals() {
  local st changed
  st="$(git -C "$EV" status --porcelain --untracked-files=all -- . ':(exclude)evidence/' 2>/dev/null)" || return 1
  changed="$(git -C "$EV" diff --name-only HEAD -- evidence/ 2>/dev/null)" || return 1
  ev_sha="$(git -C "$EV" rev-parse HEAD 2>/dev/null)" || return 1
  if [ -z "$st$changed" ]; then ev_clean=yes; else ev_clean=no; fi
}
read_root || { echo "refused: cannot read git state of $SUPERPOWERS_ROOT" >&2; exit 2; }
[ "$cur_clean" = yes ] || { echo "refused: $SUPERPOWERS_ROOT has uncommitted changes" >&2; exit 2; }
head_sha="$cur_sha"
case "$head_sha" in "$pin"*) ;; *) echo "refused: $arm needs HEAD $pin, found $head_sha" >&2; exit 2 ;; esac
E="$(cd "$(dirname "$0")" && pwd)"
EV="$(cd "${LAUNCH_EVALS_ROOT:-$E/../..}" && pwd)" || { echo "refused: cannot enter the evals root ${LAUNCH_EVALS_ROOT:-$E/../..}" >&2; exit 2; }
read_evals || { echo "refused: cannot read git state of evals root $EV" >&2; exit 2; }
[ "$ev_clean" = yes ] || { echo "refused: evals root $EV has changes outside evidence/ or to tracked files under evidence/" >&2; exit 2; }
evals_head="$ev_sha"
case "$evals_head" in "$evals_pin"*) ;; *) echo "refused: evals root needs HEAD $evals_pin, found $evals_head" >&2; exit 2 ;; esac
logs="${LAUNCH_LOG_DIR:-$E/logs}"
mkdir -p "$logs"
cd "$EV" || exit 1
# Check every target first so a collision cannot leave earlier runs done and
# later ones unstarted.
for i in $(seq "$first" $((first + count - 1))); do
  [ ! -e "$logs/$arm-$i.log" ] || { echo "log exists: $logs/$arm-$i.log; nothing was launched" >&2; exit 1; }
done
# last_log is the last log opened for writing. The trap finds the session
# through the job table rather than a saved pid: bash adds the job before it
# runs the trap, so a signal in the instant after the start, before any
# assignment from $!, still reaches it. A waited job leaves the table, and
# -r lists only jobs bash has not yet reaped, so no pid the system may have
# reused is signalled.
last_log=
on_signal() {
  local p
  for p in $(jobs -pr); do kill -TERM "$p" 2>/dev/null; wait "$p"; done
  [ -z "$last_log" ] || echo "stopped: $1" >> "$last_log"
  exit 143
}
trap 'on_signal TERM' TERM
trap 'on_signal INT' INT
for i in $(seq "$first" $((first + count - 1))); do
  log="$logs/$arm-$i.log"
  if ! read_root; then echo "drift before $arm-$i: cannot read git state of $SUPERPOWERS_ROOT" >&2; exit 3; fi
  if [ "$cur_clean" != yes ]; then echo "drift before $arm-$i: $SUPERPOWERS_ROOT has uncommitted changes" >&2; exit 3; fi
  if [ "$cur_sha" != "$head_sha" ]; then echo "drift before $arm-$i: HEAD moved from $head_sha to $cur_sha" >&2; exit 3; fi
  if ! read_evals; then echo "drift before $arm-$i: cannot read git state of evals root $EV" >&2; exit 3; fi
  if [ "$ev_clean" != yes ]; then echo "drift before $arm-$i: evals root $EV has changes outside evidence/ or to tracked files under evidence/" >&2; exit 3; fi
  if [ "$ev_sha" != "$evals_head" ]; then echo "drift before $arm-$i: evals HEAD moved from $evals_head to $ev_sha" >&2; exit 3; fi
  last_log="$log"
  { echo "root: $SUPERPOWERS_ROOT"; echo "pin: $cur_sha"; echo "evals-pin: $ev_sha"; echo "claude: $(claude --version 2>&1)"; echo "started: $(date -u +%Y-%m-%dT%H:%M:%SZ)"; } > "$log"
  # shellcheck disable=SC2086  # the seam is a command with arguments
  ${LAUNCH_QUORUM:-bun run quorum} run "$scen" --coding-agent claude-auto >> "$log" 2>&1 &
  wait "$!"; rc=$?
  if read_root; then echo "post-pin: $cur_sha clean=$cur_clean" >> "$log"; else cur_clean=no; echo "post-pin: unreadable clean=no" >> "$log"; fi
  if read_evals; then echo "post-evals-pin: $ev_sha clean=$ev_clean" >> "$log"; else ev_clean=no; echo "post-evals-pin: unreadable clean=no" >> "$log"; fi
  echo "run $arm-$i exit $rc"
  # Drift during the session (including the last one) must not exit 0.
  if [ "$cur_clean" != yes ] || [ "$cur_sha" != "$head_sha" ]; then
    echo "drift during $arm-$i: $SUPERPOWERS_ROOT changed from $head_sha during the run" >&2
    exit 3
  fi
  if [ "$ev_clean" != yes ] || [ "$ev_sha" != "$evals_head" ]; then
    echo "drift during $arm-$i: evals root $EV changed from $evals_head during the run" >&2
    exit 3
  fi
done
echo "done: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
