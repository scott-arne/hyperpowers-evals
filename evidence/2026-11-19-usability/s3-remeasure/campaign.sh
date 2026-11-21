#!/usr/bin/env bash
# campaign.sh FIRST LAST
# Reps FIRST..LAST of s3-design-review for both re-measure arms, interleaved
# (pre19 rep 1, current rep 1, pre19 rep 2, ...) and run 4 at a time, so both
# texts meet the same hour. Then each rep that wrote no message (a void) is
# re-run as <rep>r1, <rep>r2, ... until one writes a message, at most three
# replacements per arm, each listed in replacements.tsv (arm, rep,
# replacement, reason) before it runs. A void left once the cap is spent goes
# to voids-unreplaced.txt. A restart launches only reps that never ran.
set -uo pipefail
D=$(cd "$(dirname "$0")" && pwd)
RUNS=${S3_REMEASURE_ROOT:-/Users/johnss51/.cache/hyperpowers/usability-eval/s3-remeasure}/runs
FIRST=${1:?usage: campaign.sh FIRST LAST}; LAST=${2:?usage: campaign.sh FIRST LAST}
case "$FIRST$LAST" in *[!0-9]*) echo "FIRST and LAST are rep numbers" >&2; exit 2 ;; esac
batch="$D/batch-$FIRST-$LAST.txt"; todo="$D/todo-$FIRST-$LAST.txt"
: > "$batch"; : > "$todo"
rep=$FIRST
while [ "$rep" -le "$LAST" ]; do
  for arm in pre19 current; do
    echo "$arm $rep" >> "$batch"
    [ -e "$RUNS/$arm/s3-design-review-r$rep" ] || echo "$arm $rep" >> "$todo"
  done
  rep=$((rep + 1))
done
# shellcheck disable=SC2016
xargs -P 4 -L 1 bash -c 'bash "$0/run.sh" "$1" "$2" > "$0/log-$1-r$2.txt" 2>&1' "$D" < "$todo"
touch "$D/replacements.tsv"
while read -r arm rep; do
  [ -s "$D/outputs/$arm/s3-design-review-r$rep.md" ] && continue
  k=$(awk -F '\t' -v a="$arm" -v r="$rep" '$1 == a && $2 == r' "$D/replacements.tsv" | wc -l | tr -d ' ')
  if [ "$k" -gt 0 ] && [ ! -e "$RUNS/$arm/s3-design-review-r${rep}r$k" ]; then
    bash "$D/run.sh" "$arm" "${rep}r$k" > "$D/log-$arm-r${rep}r$k.txt" 2>&1
  fi
  [ "$k" -gt 0 ] && [ -s "$D/outputs/$arm/s3-design-review-r${rep}r$k.md" ] && continue
  while :; do
    used=$(grep -c "^$arm	" "$D/replacements.tsv")
    if [ "$used" -ge 3 ]; then
      grep -qxF "$arm r$rep" "$D/voids-unreplaced.txt" 2>/dev/null || echo "$arm r$rep" >> "$D/voids-unreplaced.txt"
      break
    fi
    k=$((k + 1))
    printf '%s\t%s\t%sr%s\t%s\n' "$arm" "$rep" "$rep" "$k" "no message file" >> "$D/replacements.tsv"
    bash "$D/run.sh" "$arm" "${rep}r$k" > "$D/log-$arm-r${rep}r$k.txt" 2>&1
    [ -s "$D/outputs/$arm/s3-design-review-r${rep}r$k.md" ] && break
  done
done < "$batch"
echo "s3 re-measure $FIRST-$LAST finished"
