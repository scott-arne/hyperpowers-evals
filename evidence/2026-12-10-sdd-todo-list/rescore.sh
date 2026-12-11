#!/usr/bin/env bash
# Re-run the todo-sequence check over every campaign log, reading each run's
# committed copy under <arm>-runs/ rather than results/, which is scratch.
# The tally files keep the verdicts stored at run time; this script exists
# because the check recorded only the first `sdd-state start` and `done` of a
# Bash command until c30a405bb1, so batched starts scored as failures.
# Each run is one line; the check's output lines are joined with ' | ' so every
# reason stays visible.
# Usage, from the evals root: bash evidence/2026-12-10-sdd-todo-list/rescore.sh
set -u
cd "$(dirname "$0")/../.." || exit 1
E=evidence/2026-12-10-sdd-todo-list
for f in "$E"/logs/*.log; do
  arm=$(basename "$f" .log)
  arm=${arm%-*}
  rid=$(sed -n 's/^run-id: //p' "$f")
  H=$E/$arm-runs/workspaces/$rid/home
  if [ ! -d "$H" ]; then
    echo "$(basename "$f" .log) ${rid##*-} missing $H"
    continue
  fi
  out=$(bun run src/cli/check-todo-sequence.ts --home "$H" \
    --seed-dir "$H/.claude/tasks-seed" \
    --expect 'Task 1: Package skeleton and the word splitter' \
    --expect 'Task 3: The word counter' \
    --expect 'Task 4: The line counter' \
    --expect 'Task 2: The report formatter' \
    --expect 'Task 5: The command-line entry point' 2>&1)
  rc=$?
  echo "$(basename "$f" .log) ${rid##*-} rc=$rc $(printf '%s' "$out" | paste -sd '|' - | sed 's/|/ | /g')"
done
