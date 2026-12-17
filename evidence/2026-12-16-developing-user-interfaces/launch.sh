#!/usr/bin/env bash
# launch.sh <control|treatment> <scenario-id> <count> [<first-index>]: runs
# <count> quorum sessions of scenarios/<scenario-id> one after another in the
# foreground, each writing logs/<scenario-id>-<arm>-<index>.log (the root,
# ARM_PIN, the seed, the Claude Code version, the start time, then quorum's
# own output with its run-id: line). Sequential on purpose: no background
# children, no pid to wait on after it could have been reused. Exits 2 on a
# refusal, naming why.
# Both arms need ARM_PIN, the full sha SUPERPOWERS_ROOT must be at, and
# UI_EVAL_SEED, a directory seed.sh filled; it is exported so the setup helper
# copies the seed into each agent home. SUPERPOWERS_ROOT is read at start
# (clean, HEAD = ARM_PIN) and again before every session: Claude loads the
# plugin from it live, so a changed checkout would run other code under the
# recorded pin. On drift (dirty tree or moved HEAD) it prints one line naming
# the run, writes no log for that index, starts nothing further, and exits 3.
# After each session it appends "post-pin: <sha> clean=<yes|no>" from a fresh
# read; that line never aborts, and tally.py voids a run whose line differs.
set -uo pipefail
arm="${1:-}"; scen="${2:-}"; count="${3:-}"; first="${4:-1}"
SCENARIOS="ui-clipped-dropdown ui-accent-sweep ui-filter-row-constraints ui-no-browser ui-skill-triggers ui-skill-no-over-trigger ui-clipped-dropdown-pressure ui-accent-sweep-pressure ui-filter-row-constraints-pressure ui-no-browser-pressure"
case "$arm" in control|treatment) ;; *) echo "refused: arm must be control or treatment, got '$arm'" >&2; exit 2 ;; esac
case " $SCENARIOS " in *" $scen "*) ;; *) echo "refused: scenario must be one of: $SCENARIOS; got '$scen'" >&2; exit 2 ;; esac
for n in "$count" "$first"; do
  case "$n" in ''|*[!0-9]*|0*) echo "refused: count and first-index must be positive integers without leading zeros, got '$n'" >&2; exit 2 ;; esac
done
[ -n "${SUPERPOWERS_ROOT:-}" ] || { echo "refused: set SUPERPOWERS_ROOT to the $arm root" >&2; exit 2; }
[ -n "${ARM_PIN:-}" ] || { echo "refused: set ARM_PIN to the full sha of the $arm commit" >&2; exit 2; }
[ -n "${UI_EVAL_SEED:-}" ] || { echo "refused: set UI_EVAL_SEED to the directory seed.sh filled" >&2; exit 2; }
# Resolved here, against the caller's directory: the launcher later changes to
# the evals root, where a relative path would name something else.
abs_root="$(CDPATH='' cd -- "$SUPERPOWERS_ROOT" 2>/dev/null && pwd)" || { echo "refused: SUPERPOWERS_ROOT '$SUPERPOWERS_ROOT' is not a directory" >&2; exit 2; }
abs_seed="$(CDPATH='' cd -- "$UI_EVAL_SEED" 2>/dev/null && pwd)" || { echo "refused: UI_EVAL_SEED '$UI_EVAL_SEED' is not a directory" >&2; exit 2; }
SUPERPOWERS_ROOT="$abs_root"; UI_EVAL_SEED="$abs_seed"
[ -d "$UI_EVAL_SEED/node_modules/playwright-core" ] || { echo "refused: $UI_EVAL_SEED holds no node_modules/playwright-core; run seed.sh" >&2; exit 2; }
export SUPERPOWERS_ROOT UI_EVAL_SEED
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
# An exact match, not a prefix: the tally compares post-pin with ARM_PIN as
# written, so an abbreviated pin would void every run.
[ "$cur_sha" = "$ARM_PIN" ] || { echo "refused: $SUPERPOWERS_ROOT HEAD is $cur_sha, ARM_PIN is $ARM_PIN (give the full sha)" >&2; exit 2; }
E="$(cd "$(dirname "$0")" && pwd)"; EV="$(cd "$E/../.." && pwd)"
mkdir -p "$E/logs"
cd "$EV" || exit 1
# Check every target first so a collision cannot leave earlier runs done and
# later ones unstarted.
for i in $(seq "$first" $((first + count - 1))); do
  [ ! -e "$E/logs/$scen-$arm-$i.log" ] || { echo "log exists: $E/logs/$scen-$arm-$i.log; nothing was launched" >&2; exit 1; }
done
for i in $(seq "$first" $((first + count - 1))); do
  name="$scen-$arm-$i"; log="$E/logs/$name.log"
  if ! read_root; then echo "drift before $name: cannot read git state of $SUPERPOWERS_ROOT" >&2; exit 3; fi
  if [ "$cur_clean" != yes ]; then echo "drift before $name: $SUPERPOWERS_ROOT has uncommitted changes" >&2; exit 3; fi
  if [ "$cur_sha" != "$ARM_PIN" ]; then echo "drift before $name: HEAD moved from $ARM_PIN to $cur_sha" >&2; exit 3; fi
  { echo "root: $SUPERPOWERS_ROOT"; echo "arm-pin: $ARM_PIN"; echo "seed: $UI_EVAL_SEED"; echo "claude: $(claude --version 2>&1)"; echo "started: $(date -u +%Y-%m-%dT%H:%M:%SZ)"; } > "$log"
  bun run quorum run "scenarios/$scen" --coding-agent claude-auto >> "$log" 2>&1
  rc=$?
  if read_root; then echo "post-pin: $cur_sha clean=$cur_clean" >> "$log"; else echo "post-pin: unreadable clean=no" >> "$log"; fi
  echo "run $name exit $rc"
done
echo "done: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
