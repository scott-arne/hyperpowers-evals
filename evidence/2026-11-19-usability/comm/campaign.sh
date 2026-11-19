#!/usr/bin/env bash
# campaign.sh FIRST LAST [SCENARIO...]
# Reps FIRST..LAST of each named micro-test scenario (all three by default)
# for both arms, 4 at a time. Then each rep that wrote no message (a void) is
# re-run as <rep>r1, <rep>r2, ... until one writes a message, at most three
# replacements per arm and scenario across the whole campaign, each listed in
# comm/replacements.tsv (arm, scenario, rep, replacement, reason) before it
# runs. A void left once the cap is spent goes to comm/voids-unreplaced.txt,
# and its cell is reported short to your human partner.
set -uo pipefail
D=$(cd "$(dirname "$0")" && pwd)
OUTD=/Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-11-19-usability/task-4-runs/comm
FIRST=${1:?usage: campaign.sh FIRST LAST [SCENARIO...]}; LAST=${2:?usage: campaign.sh FIRST LAST [SCENARIO...]}
shift 2
case "$FIRST$LAST" in *[!0-9]*) echo "FIRST and LAST are rep numbers" >&2; exit 2 ;; esac
scens=("$@"); [ "${#scens[@]}" -gt 0 ] || scens=(s1-report s2-reply s3-design-review)
batch="$D/batch-$FIRST-$LAST.txt"
: > "$batch"
for arm in control treatment; do
  for scen in "${scens[@]}"; do
    rep=$FIRST
    while [ "$rep" -le "$LAST" ]; do echo "$arm $scen $rep" >> "$batch"; rep=$((rep + 1)); done
  done
done
# The single quotes are deliberate: xargs hands each line's fields to the
# inner bash as $1 to $3, with the directory as $0.
# shellcheck disable=SC2016
xargs -P 4 -L 1 bash -c 'bash "$0/run-comm.sh" "$1" "$2" "$3" > "$0/log-$1-$2-r$3.txt" 2>&1' "$D" < "$batch"
touch "$D/replacements.tsv"
while read -r arm scen rep; do
  [ -s "$OUTD/$arm/$scen-r$rep.md" ] && continue
  k=1
  while :; do
    used=$(grep -c "^$arm	$scen	" "$D/replacements.tsv")
    if [ "$used" -ge 3 ]; then echo "$arm $scen r$rep" >> "$D/voids-unreplaced.txt"; break; fi
    printf '%s\t%s\t%s\t%sr%s\t%s\n' "$arm" "$scen" "$rep" "$rep" "$k" "no message file" >> "$D/replacements.tsv"
    bash "$D/run-comm.sh" "$arm" "$scen" "${rep}r$k" > "$D/log-$arm-$scen-r${rep}r$k.txt" 2>&1
    [ -s "$OUTD/$arm/$scen-r${rep}r$k.md" ] && break
    k=$((k + 1))
  done
done < "$batch"
echo "comm campaign $FIRST-$LAST finished"
