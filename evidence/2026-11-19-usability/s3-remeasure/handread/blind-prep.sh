#!/usr/bin/env bash
# Copy the 40 s3 re-measure outputs under shuffled numeric names for a blind
# hand-read. The key (number -> arm, rep) stays outside the blind directory.
set -euo pipefail
SRC=/Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-11-19-usability/s3-remeasure/outputs
B=/Users/johnss51/.cache/hyperpowers/usability-eval/s3-remeasure
rm -rf "$B/blind"; mkdir -p "$B/blind"
: > "$B/blind-key.tsv"
n=0
for f in $(ls "$SRC"/pre19/*.md "$SRC"/current/*.md | awk 'BEGIN{srand(20261120)} {print rand() "\t" $0}' | sort | cut -f2); do
  n=$((n + 1))
  id=$(printf '%02d' "$n")
  arm=$(basename "$(dirname "$f")")
  rep=$(basename "$f" .md | sed 's/^s3-design-review-r//')
  cp "$f" "$B/blind/$id.md"
  printf '%s\t%s\t%s\n' "$id" "$arm" "$rep" >> "$B/blind-key.tsv"
done
awk -F '\t' '$2 == "s3-design-review" {print $4 "\t" $5}' \
  /Users/johnss51/Development/agents/hyperpowers/evals/evidence/2026-11-19-usability/task-4-runs/comm-handread.tsv > "$B/calibration-examples.tsv"
echo "files: $n"
