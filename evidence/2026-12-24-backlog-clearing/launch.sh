#!/usr/bin/env bash
# launch.sh <jobs-file> <parallel>: runs the sessions a jobs file lists, one
# "<arm> <scenario> <index>" per line, <parallel> (1 to 4) at a time, and waits
# for all of them. <arm> is control or treatment. <scenario> is a scenario id,
# or s1-report, which run-comm.sh runs. <index> is 1 to 20, r1 to r3 for a
# replacement, or s1 to s9 for a session no bar counts.
#
# Run the copy in the evals clone make-clones.sh made, outside the Bash
# sandbox. The clones and pins.tsv are read from CAMPAIGN_DIR (default
# ~/.cache/hyperpowers/backlog-clearing-campaign). ROUND=<n> writes to logs-<n>/
# and comm-<n>/ instead of logs/ and comm/, for rows that are measured again.
#
# Each session writes logs/<arm>.<scenario>.<index>.log: the pins of the arm
# and of evals (pin-), their commits with clean=yes|no before (pre-) and after
# (post-) it, and what quorum or run-comm.sh printed. tally.py voids a session
# whose commits are not its pins. A session is refused, with the reason and
# without a log, when either checkout is off pins.tsv or not clean, when its log
# exists, or when a ui-* session has no browser setup. A bad jobs file launches
# nothing.
#
# TERM or INT stops the sessions this launcher started and exits 143; their
# logs end in "stopped: TERM". Claude Code stops a background command after 2
# hours, so a jobs file holds what fits in 100 minutes.
#
# Exits 0 when every session ran on checkouts that held, 1 when one was refused
# or a checkout moved, 2 on wrong usage.
set -uo pipefail
E="$(cd "$(dirname "$0")" && pwd -P)"
C="${CAMPAIGN_DIR:-$HOME/.cache/hyperpowers/backlog-clearing-campaign}"
EV="$C/evals"
LOGS="$E/logs${ROUND:+-$ROUND}"

# Sets sha and clean (yes|no) from a fresh read of the clone <name>. Sessions
# write their logs, messages and copies under the evals clone's evidence/, so
# untracked files there leave it clean. No optional locks: four sessions read
# the same clones at once.
read_clone() {
  local state
  clean=no
  sha="$(git -C "$C/$1" rev-parse HEAD 2>/dev/null)" || { sha=unreadable; return; }
  if [ "$1" = evals ]; then
    state="$(git --no-optional-locks -C "$EV" status --porcelain --untracked-files=all -- . ':(exclude)evidence/' 2>/dev/null &&
      git --no-optional-locks -C "$EV" diff --name-only HEAD -- evidence/ 2>/dev/null)" || return
  else
    state="$(git --no-optional-locks -C "$C/$1" status --porcelain --untracked-files=all 2>/dev/null)" || return
  fi
  [ -n "$state" ] || clean=yes
}

# Reads the clone <name> once, as read_clone does, and its pin into pin. Sets
# reason when the clone cannot be measured.
check_clone() {
  pin="$(awk -F '\t' -v name="$1" '$1 == name { print $2 }' "$C/pins.tsv" 2>/dev/null)"
  read_clone "$1"
  if [ -z "$pin" ]; then reason="$1 has no pin in $C/pins.tsv"
  elif [ "$sha" != "$pin" ]; then reason="$1 is at $sha, not at its pin $pin"
  elif [ "$clean" != yes ]; then reason="$1 is not clean"
  fi
}

# Says why a ui-* session cannot run. Otherwise makes UI_EVAL_SEED absolute and
# sets chrome to the browser's version. The setup helper runs on silently
# without a seed, and the post checks need the browser.
no_browser() {
  local version bin candidate
  [ -n "${UI_EVAL_SEED:-}" ] || { reason="set UI_EVAL_SEED to the directory seed.sh filled"; return; }
  version="$(python3 -c 'import json, sys; print(json.load(open(sys.argv[1]))["version"])' \
    "$UI_EVAL_SEED/node_modules/playwright-core/package.json" 2>/dev/null)"
  [ "$version" = 1.66.0 ] || { reason="UI_EVAL_SEED holds playwright-core '$version', not 1.66.0"; return; }
  UI_EVAL_SEED="$(cd "$UI_EVAL_SEED" && pwd)"
  export UI_EVAL_SEED
  # The browsers src/check/ui-fixture.ts looks for, in its order.
  bin="${CHROME_BIN:-}"
  if [ -z "$bin" ]; then
    for candidate in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome google-chrome-stable chromium chromium-browser; do
      bin="$(command -v "$candidate")" && break
    done
  fi
  chrome="$(timeout 30 "$bin" --version 2>/dev/null)" && [ -n "$chrome" ] || reason="Chrome ('$bin') does not answer --version"
}

# Stops what this shell started. The jobs come from the job table rather than
# from saved pids: a waited job leaves it, so no reused pid is signalled.
stop_jobs() {
  local pid
  trap '' TERM INT
  for pid in $(jobs -pr); do kill -TERM "$pid" 2>/dev/null; done
  wait
}

if [ "${1:-}" = --one ]; then
  arm="$2" scen="$3" i="$4" log="$LOGS/$2.$3.$4.log" reason='' chrome='' baseline=''
  refuse() { echo "refused $arm $scen $i: $1"; echo refused >> "$PROBLEMS"; exit 0; }
  [ ! -e "$log" ] || refuse "$log exists"
  case "$scen" in ui-*) no_browser; [ -z "$reason" ] || refuse "$reason" ;; esac
  # Creating the log is what claims it: the same line twice runs once. A session
  # that does not start gives it back.
  ( set -C; : > "$log" ) 2>/dev/null || refuse "$log exists"
  trap 'rm -f "$log"; exit 143' TERM
  # The one read that is held against the pin is the one the log records: a
  # clone that moves after it shows in the post- line.
  for name in "$arm" evals; do
    check_clone "$name"
    [ -z "$reason" ] || { rm -f "$log"; refuse "$reason"; }
    baseline+="pin-$name: $pin"$'\n'"pre-$name: $sha clean=$clean"$'\n'
  done
  {
    echo "root: $C/$arm"
    printf '%s' "$baseline"
    [ -z "$chrome" ] || { echo "seed: $UI_EVAL_SEED"; echo "chrome: $chrome"; }
    echo "claude: $(claude --version 2>&1)"
    echo "grader: ${GAUNTLET_AGENT_MODEL:-the default of Gauntlet}"
    echo "started: $(date -u +%FT%TZ)"
  } >> "$log"
  trap 'stop_jobs; echo "stopped: TERM" >> "$log"; exit 143' TERM
  cd "$EV" || exit 1
  if [ "$scen" = s1-report ]; then
    bash "$E/run-comm.sh" "$arm" "$i" >> "$log" 2>&1 < /dev/null &
  else
    SUPERPOWERS_ROOT="$C/$arm" bun run quorum run "scenarios/$scen" --coding-agent claude-auto >> "$log" 2>&1 < /dev/null &
  fi
  wait "$!"; rc=$?
  for name in "$arm" evals; do
    read_clone "$name"
    echo "post-$name: $sha clean=$clean" >> "$log"
    [[ "$baseline" = *"pre-$name: $sha clean=$clean"$'\n'* ]] || { echo "$name moved during $arm $scen $i"; echo moved >> "$PROBLEMS"; }
  done
  echo "ended: $(date -u +%FT%TZ)" >> "$log"
  echo "$arm $scen $i exit $rc"
  exit 0
fi

# A shell without job control starts a `&` command with SIGINT ignored, and Bash
# cannot trap a signal it inherited that way. So start once more, in this
# process, with SIGINT at its default. Python ignores SIGPIPE and SIGXFSZ for
# itself, which exec would pass on, so they are set back too.
if [ -z "${LAUNCH_SIGINT_RESET:-}" ]; then
  LAUNCH_SIGINT_RESET=1 exec python3 -I -c 'import os, signal, sys
for s in (signal.SIGINT, signal.SIGPIPE, signal.SIGXFSZ):
    signal.signal(s, signal.SIG_DFL)
os.execvp("bash", ["bash", *sys.argv[1:]])' "$0" "$@"
fi
unset LAUNCH_SIGINT_RESET

usage() { echo "launch.sh: $1" >&2; echo "usage: launch.sh <jobs-file> <parallel>" >&2; exit 2; }
case "${ROUND:-1}" in *[!0-9]*) usage "ROUND is a number, got '$ROUND'" ;; esac
case "${2:-}" in [1-4]) ;; *) usage "parallel is 1 to 4, got '${2:-}'" ;; esac
[ -f "$1" ] || usage "no jobs file '$1'"
clone_copy="$EV/evidence/$(basename "$E")"
[ "$E" = "$(cd "$clone_copy" 2>/dev/null && pwd -P)" ] || usage "run the copy in the evals clone: $clone_copy/launch.sh"
jobs_list=()
while read -r arm scen i rest || [ -n "$arm" ]; do
  [ -n "$arm" ] || continue
  line="$arm $scen $i${rest:+ $rest}"
  case "$arm" in control|treatment) ;; *) usage "arm is control or treatment: $line" ;; esac
  [[ "$i" =~ ^([1-9]|1[0-9]|20|r[1-3]|s[1-9])$ && -z "$rest" ]] || usage "index is 1 to 20, r1 to r3 or s1 to s9: $line"
  if [ "$scen" != s1-report ]; then
    [[ "$scen" =~ ^[a-z0-9-]+$ && -f "$EV/scenarios/$scen/story.md" ]] || usage "no scenario $scen in the evals clone: $line"
  fi
  jobs_list+=("$arm $scen $i")
done < "$1"
[ "${#jobs_list[@]}" -gt 0 ] || usage "no jobs in '$1'"

# A session must not inherit what the shell that started this launcher opted
# into, such as the todo tools. quorum's launch-agent drops these variables for
# the agent it runs; run-comm.sh has no such step. The provider switches stay:
# quorum, Gauntlet and run-comm.sh sign in by them.
for name in $(compgen -e); do
  case "$name" in
    CLAUDE_CODE_USE_VERTEX|CLAUDE_CODE_USE_BEDROCK) ;;
    CLAUDE*|BASH_DEFAULT_TIMEOUT_MS|BASH_MAX_TIMEOUT_MS|ENABLE_PROMPT_CACHING_1H) unset "$name" ;;
  esac
done

mkdir -p "$LOGS" || exit 1
PROBLEMS="$(mktemp)" || exit 1
export PROBLEMS CAMPAIGN_DIR="$C"
trap 'rm -f "$PROBLEMS"' EXIT
trap 'stop_jobs; exit 143' TERM INT
for job in "${jobs_list[@]}"; do
  while [ "$(jobs -pr | wc -l)" -ge "$2" ]; do sleep 0.2; done
  # shellcheck disable=SC2086  # three checked words
  bash "$E/launch.sh" --one $job &
done
wait
[ ! -s "$PROBLEMS" ]
