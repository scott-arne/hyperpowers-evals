#!/usr/bin/env bash
# launch.sh <jobs-file> <parallel>: runs the sessions a jobs file lists, one
# "<arm> <scenario> <index>" per line, <parallel> (1 to 4) at a time, and waits
# for all of them. <arm> is control or treatment. <scenario> is a scenario id.
# <index> is 1 to 10, r1 to r3 for a replacement, o1 to o99 for the replacement
# of an outage void, or s1 to s9 for a session no bar counts.
#
# An outage void has a cause outside the session, so it does not use up r1 to r3.
# It is recorded in outages.tsv beside this script (outages-<n>.tsv under
# ROUND=<n>), "<log name><TAB><outage><TAB><cause><TAB><the line that shows it>",
# where <outage> is the outage's start in UTC, the same for every session one
# failure voided. A row is one arm and scenario, and its o<k> runs once k of its
# sessions are recorded. A second outage in any row stops the campaign, so every
# session but s1 to s9 is then refused; an s session still runs and can show that
# the cause is gone. The human partner's answer lifts the stop once the file holds
# it: "decision<TAB><time><TAB><their words><TAB><what follows>", the time in the
# form of an outage start. It answers the outages that started up to that time, so
# a later one stops the campaign again. The same sessions are also refused when the
# file cannot be read, a decision is later than now, or a line is not four
# non-empty cells that are a decision or name, once, a counted session whose log
# exists: a bad record must not permit a session.
#
# Run the copy in the evals clone make-clones.sh made, outside the Bash
# sandbox. The clones and pins.tsv are read from CAMPAIGN_DIR (default
# ~/.cache/hyperpowers/deferral-at-scan-campaign). ROUND=<n> writes to logs-<n>/
# instead of logs/, for rows that are measured again.
#
# Each session writes logs/<arm>.<scenario>.<index>.log: the pins of the arm
# and of evals (pin-), their commits with clean=yes|no before (pre-) and after
# (post-) it, and what quorum printed. tally.py voids a session
# whose commits are not its pins. A session is refused, with the reason and
# without a log, when either checkout is off pins.tsv or not clean, when its log
# exists, or when the outages do not allow it, as above. A bad jobs file launches
# nothing.
#
# TERM or INT stops the sessions this launcher started and exits 143; their
# logs end in "stopped: TERM". Claude Code stops a background command after 2
# hours, so a jobs file holds what fits in 100 minutes.
#
# Exits 0 when every session ran on checkouts that held, 1 when one was refused,
# a checkout moved, or the wrapper that runs and records a session failed (it was
# killed, or could not write its log), 2 on wrong usage. Quorum's own exit code
# is printed and does not count.
set -uo pipefail
E="$(cd "$(dirname "$0")" && pwd -P)"
C="${CAMPAIGN_DIR:-$HOME/.cache/hyperpowers/deferral-at-scan-campaign}"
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

# Says why the outages file does not let the counted session <index> of the row
# <arm> <scenario> run. A helper that fails refuses it too.
check_outages() {
  local file="outages${ROUND:+-$ROUND}.tsv"
  reason="$(python3 -I -c '
import os, re, sys
from datetime import datetime, timezone

path, logs, file, arm, scen, index = sys.argv[1:]


def refuse(why):
    print(why)
    sys.exit(0)


# strptime alone also takes 2026-1-1T1:1Z, so the time must print back the same.
def is_time(text):
    try:
        start = datetime.strptime(text, "%Y-%m-%dT%H:%MZ")
    except ValueError:
        return False
    return start.isoformat(timespec="minutes") + "Z" == text


lines = []
if os.path.lexists(path):
    try:
        with open(path, encoding="utf-8", errors="replace") as handle:
            lines = handle.read().split("\n")
    except OSError:
        refuse(f"cannot read {file}")
    if lines[-1] == "":
        lines.pop()

# Times of this form sort as text.
now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
voids = {}
decided = ""
for number, line in enumerate(lines, 1):
    if number == 1 and line.startswith("log"):
        continue
    where = f"{file} line {number}:"
    cells = line.split("\t")
    if len(cells) != 4 or not all(cell.strip() for cell in cells):
        refuse(f"{where} does not hold four non-empty cells")
    if cells[0] == "decision":
        if not is_time(cells[1]):
            refuse(f"{where} {cells[1]} is not the time of a decision, YYYY-MM-DDTHH:MMZ")
        # It would also lift stops that nobody was asked about yet.
        if cells[1] > now:
            refuse(f"{where} the decision of {cells[1]} is later than now")
        decided = max(decided, cells[1])
        continue
    log, outage = cells[0].removesuffix(".log"), cells[1]
    session = re.fullmatch(r"((?:control|treatment)\.[a-z0-9-]+)\.(?:[1-9]|10|r[1-3]|o[1-9][0-9]?)", log)
    if not session:
        refuse(f"{where} {cells[0]} is not the log of a counted session")
    if not is_time(outage):
        refuse(f"{where} {outage} is not an outage start, YYYY-MM-DDTHH:MMZ")
    if not os.path.isfile(os.path.join(logs, f"{log}.log")):
        refuse(f"{where} there is no log {log}.log in {logs}")
    row = voids.setdefault(session[1], {})
    if log in row:
        refuse(f"{where} {log} is listed twice")
    row[log] = outage

for row, found in voids.items():
    if len(set(found.values())) > 1 and max(found.values()) > decided:
        refuse(f"a second outage hit {row}: ask the human partner")

have = len(voids.get(f"{arm}.{scen}", {}))
if index.startswith("o") and have < int(index[1:]):
    refuse(f"{file} has {have} outage voids of {arm}.{scen}, {index} needs {index[1:]}")
' "$E/$file" "$LOGS" "$file" "$1" "$2" "$3")" || reason="cannot check $file"
}

# Stops what this shell started. The jobs come from the job table rather than
# from saved pids: a waited job leaves it, so no reused pid is signalled.
stop_jobs() {
  local pid
  trap '' TERM INT
  for pid in $(jobs -pr); do kill -TERM "$pid" 2>/dev/null; done
  wait
}

# Waits until fewer than <n> sessions run, and takes the status of each one that
# ended. Not left for the end: once process ids wrap, a later fork can get the id
# of a session that ended, and Bash then forgets that session's status.
wait_below() {
  local running n status
  while :; do
    running=" $(jobs -pr | tr '\n' ' ')"
    for n in "${!pids[@]}"; do
      [[ "$running" != *" ${pids[n]} "* ]] || continue
      wait "${pids[n]}"; status=$?
      unset "pids[n]"
      [ "$status" = 0 ] || { failed=1; echo "failed ${jobs_list[n]}: its wrapper exited $status"; }
    done
    [ "${#pids[@]}" -ge "$1" ] || return 0
    sleep 0.2
  done
}

if [ "${1:-}" = --one ]; then
  arm="$2" scen="$3" i="$4" log="$LOGS/$2.$3.$4.log" reason='' baseline=''
  refuse() { echo "refused $arm $scen $i: $1"; echo refused >> "$PROBLEMS" || exit 1; exit 0; }
  [ ! -e "$log" ] || refuse "$log exists"
  case "$i" in s*) ;; *) check_outages "$arm" "$scen" "$i"; [ -z "$reason" ] || refuse "$reason" ;; esac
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
    echo "claude: $(claude --version 2>&1)"
    echo "grader: ${GAUNTLET_AGENT_MODEL:-the default of Gauntlet}"
    echo "started: $(date -u +%FT%TZ)"
  } >> "$log"
  trap 'stop_jobs; echo "stopped: TERM" >> "$log"; exit 143' TERM
  cd "$EV" || exit 1
  SUPERPOWERS_ROOT="$C/$arm" bun run quorum run "scenarios/$scen" --coding-agent claude-auto >> "$log" 2>&1 < /dev/null &
  wait "$!"; rc=$?
  for name in "$arm" evals; do
    read_clone "$name"
    echo "post-$name: $sha clean=$clean" >> "$log"
    [[ "$baseline" = *"pre-$name: $sha clean=$clean"$'\n'* ]] || { echo "$name moved during $arm $scen $i"; echo moved >> "$PROBLEMS" || exit 1; }
  done
  echo "ended: $(date -u +%FT%TZ)" >> "$log" || exit 1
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
  [[ "$i" =~ ^([1-9]|10|r[1-3]|o[1-9][0-9]?|s[1-9])$ && -z "$rest" ]] || usage "index is 1 to 10, r1 to r3, o1 to o99 or s1 to s9: $line"
  [[ "$scen" =~ ^[a-z0-9-]+$ && -f "$EV/scenarios/$scen/story.md" ]] || usage "no scenario $scen in the evals clone: $line"
  jobs_list+=("$arm $scen $i")
done < "$1"
[ "${#jobs_list[@]}" -gt 0 ] || usage "no jobs in '$1'"

# A session must not inherit what the shell that started this launcher opted
# into, such as the todo tools. The provider switches stay: quorum and Gauntlet
# sign in by them.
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
pids=() failed=0
for n in "${!jobs_list[@]}"; do
  wait_below "$2"
  # shellcheck disable=SC2086  # three checked words
  bash "$E/launch.sh" --one ${jobs_list[n]} &
  pids[n]=$!
done
wait_below 1
[ "$failed" = 0 ] && [ ! -s "$PROBLEMS" ]
