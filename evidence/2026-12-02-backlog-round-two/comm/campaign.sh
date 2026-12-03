#!/usr/bin/env bash
# campaign.sh FIRST LAST [SCENARIO...]
# COMM_ARMS names the arms to run (default "control treatment"; the round two regressions run treatment alone).
# Reps FIRST..LAST of each named micro-test scenario (all three by default)
# for both arms, 4 at a time. Then each rep that wrote no message (a void) is
# re-run as <rep>r1, <rep>r2, ... until one writes a message, at most three
# replacements per arm and scenario across the whole campaign, each listed in
# comm/replacements.tsv (arm, scenario, rep, replacement, reason) before it
# runs. A void left once the cap is spent goes to comm/voids-unreplaced.txt,
# and its cell is reported short to your human partner. A restart launches
# only the reps that never ran and picks each void's chain up from its last
# listed replacement, so no run is repeated and no row is listed twice.
set -uo pipefail
D=$(cd "$(dirname "$0")" && pwd)
OUTD=$(cd "$D/.." && pwd)/comm-runs
RUNS=${USABILITY_EVAL_ROOT:-/Users/johnss51/.cache/hyperpowers/round-two-eval}/comm/runs
FIRST=${1:?usage: campaign.sh FIRST LAST [SCENARIO...]}; LAST=${2:?usage: campaign.sh FIRST LAST [SCENARIO...]}
shift 2
case "$FIRST$LAST" in *[!0-9]*) echo "FIRST and LAST are rep numbers" >&2; exit 2 ;; esac
scens=("$@"); [ "${#scens[@]}" -gt 0 ] || scens=(s1-report s2-reply s3-design-review)
seen_scen=" "
for scen in "${scens[@]}"; do
  case "$scen" in s1-report|s2-reply|s3-design-review) ;; *) echo "unknown scenario '$scen': s1-report, s2-reply or s3-design-review" >&2; exit 2 ;; esac
  # A repeated scenario would run the same rep twice at once in one run directory.
  case "$seen_scen" in *" $scen "*) echo "scenario '$scen' named more than once" >&2; exit 2 ;; esac
  seen_scen="$seen_scen$scen "
done
read -r -a arms <<< "${COMM_ARMS:-control treatment}"
[ "${#arms[@]}" -gt 0 ] || { echo "COMM_ARMS names no arm" >&2; exit 2; }
seen=" "
for arm in "${arms[@]}"; do
  case "$arm" in control|treatment) ;; *) echo "COMM_ARMS names control and treatment only, got '$arm'" >&2; exit 2 ;; esac
  # A repeated arm would launch two sessions into one run directory.
  case "$seen" in *" $arm "*) echo "COMM_ARMS names '$arm' more than once" >&2; exit 2 ;; esac
  seen="$seen$arm "
done
batch="$D/batch-$FIRST-$LAST.txt"
todo="$D/todo-$FIRST-$LAST.txt"
: > "$batch"; : > "$todo"
for arm in "${arms[@]}"; do
  for scen in "${scens[@]}"; do
    rep=$FIRST
    while [ "$rep" -le "$LAST" ]; do
      echo "$arm $scen $rep" >> "$batch"
      [ -e "$RUNS/$arm/$scen-r$rep" ] || echo "$arm $scen $rep" >> "$todo"
      rep=$((rep + 1))
    done
  done
done
# The single quotes are deliberate: xargs hands each line's fields to the
# inner bash as $1 to $3, with the directory as $0.
# shellcheck disable=SC2016
xargs -P 4 -L 1 bash -c 'bash "$0/run-comm.sh" "$1" "$2" "$3" > "$0/log-$1-$2-r$3.txt" 2>&1' "$D" < "$todo"
touch "$D/replacements.tsv"
while read -r arm scen rep; do
  [ -s "$OUTD/$arm/$scen-r$rep.md" ] && continue
  # k is this rep's last listed replacement. One listed but never started
  # (the campaign stopped in between) runs now without a second row.
  k=$(awk -F '\t' -v a="$arm" -v s="$scen" -v r="$rep" '$1 == a && $2 == s && $3 == r' "$D/replacements.tsv" | wc -l | tr -d ' ')
  if [ "$k" -gt 0 ] && [ ! -e "$RUNS/$arm/$scen-r${rep}r$k" ]; then
    bash "$D/run-comm.sh" "$arm" "$scen" "${rep}r$k" > "$D/log-$arm-$scen-r${rep}r$k.txt" 2>&1
  fi
  [ "$k" -gt 0 ] && [ -s "$OUTD/$arm/$scen-r${rep}r$k.md" ] && continue
  while :; do
    used=$(grep -c "^$arm	$scen	" "$D/replacements.tsv")
    if [ "$used" -ge 3 ]; then
      grep -qxF "$arm $scen r$rep" "$D/voids-unreplaced.txt" 2>/dev/null || echo "$arm $scen r$rep" >> "$D/voids-unreplaced.txt"
      break
    fi
    k=$((k + 1))
    printf '%s\t%s\t%s\t%sr%s\t%s\n' "$arm" "$scen" "$rep" "$rep" "$k" "no message file" >> "$D/replacements.tsv"
    bash "$D/run-comm.sh" "$arm" "$scen" "${rep}r$k" > "$D/log-$arm-$scen-r${rep}r$k.txt" 2>&1
    [ -s "$OUTD/$arm/$scen-r${rep}r$k.md" ] && break
  done
done < "$batch"
echo "comm campaign $FIRST-$LAST finished"
