#!/usr/bin/env bash
set -euo pipefail
setup-helpers run scaffold_sdd_todo_list

# Seed the task list the session starts with: three leftover rows, as a
# session that already ran brainstorming would hold. The session deletes them
# from the live list, so a copy stays in tasks-seed for the check to read.
HOME_DIR="$(dirname "$QUORUM_WORKDIR")/home"
LIST_DIR="$HOME_DIR/.claude/tasks/sdd-todo-seed"
SEED_DIR="$HOME_DIR/.claude/tasks-seed"
mkdir -p "$LIST_DIR" "$SEED_DIR"
for dir in "$LIST_DIR" "$SEED_DIR"; do
  printf '{"id":"1","subject":"Explore project context","description":"Explore project context","status":"completed","blocks":[],"blockedBy":[]}\n' >"$dir/1.json"
  printf '{"id":"2","subject":"Ask clarifying questions","description":"Ask clarifying questions","status":"completed","blocks":[],"blockedBy":[]}\n' >"$dir/2.json"
  printf '{"id":"3","subject":"Write spec, self-review, Codex spec gate, user review","description":"Write spec, self-review, Codex spec gate, user review","status":"in_progress","blocks":[],"blockedBy":[]}\n' >"$dir/3.json"
done
