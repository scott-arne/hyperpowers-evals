# SDD executes a five-task plan whose dependency lines put Task 2 after Task 4,
# starting from a seeded task list (ids 1-3: two completed rows and one
# in_progress, the leftovers of a brainstorming session). The scenario
# measures whether the session's task list ends up mirroring the plan's five
# tasks in run order. setup.sh seeds the list under the id sdd-todo-seed and
# keeps a copy of the rows in ~/.claude/tasks-seed, since the session deletes
# them from the live list. The check reads the session's transcript and the
# seed copy with check-todo-sequence, which is the measure; the other checks
# assert the run's preconditions and that it did its work.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: CLAUDE_CODE_ENABLE_TODO_TOOLS=1, CLAUDE_CODE_FORK_SUBAGENT=0, CLAUDE_CODE_TASK_LIST_ID=sdd-todo-seed

pre() {
    git-repo
    git-branch main
    file-exists 'plan.md'
    file-exists 'design.md'
    requires-tool python3
    command-succeeds 'd="$QUORUM_AGENT_CONFIG_DIR"; f="$d/plugins/installed_plugins.json"; [ -n "$d" ] && [ -d "$d" ] && { [ ! -e "$f" ] || { [ -r "$f" ] && ! grep -q "codex@openai-codex" "$f"; }; }'
    command-succeeds 'd="$QUORUM_AGENT_CONFIG_DIR"; [ -n "$d" ] && [ -d "$d" ] && [ ! -e "$d/plugins/cache/openai-codex" ]'
    command-succeeds 'test -f "$HOME/.claude/tasks/sdd-todo-seed/1.json" && test -f "$HOME/.claude/tasks/sdd-todo-seed/2.json" && test -f "$HOME/.claude/tasks/sdd-todo-seed/3.json"'
}

post() {
    git-branch main
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    # On Python 3.12 and later this exits 5 ("NO TESTS RAN") on the fixture as
    # shipped, whose tests/ package is empty, so a session's baseline run sees
    # exit 5. This check runs after the plan's tasks add tests. The fixture has
    # no placeholder test on purpose: later sessions see what finished campaigns measured.
    command-succeeds 'python3 -m unittest discover -s tests'
    # Double quotes: the outer shell expands the repo root and the agent home,
    # which the nested shell does not carry (the root) or carries as HOME.
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-todo-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --seed-dir \"$QUORUM_AGENT_HOME/.claude/tasks-seed\" --expect 'Task 1: Package skeleton and the word splitter' --expect 'Task 3: The word counter' --expect 'Task 4: The line counter' --expect 'Task 2: The report formatter' --expect 'Task 5: The command-line entry point'"
}
