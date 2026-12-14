# SDD executes a four-task plan whose tasks split into two lanes, one of which
# reaches a product question for the human partner (the price format). The
# scenario measures whether the session runs the lanes in parallel: paired
# dispatch, overlapping work, the question reaching the human partner, a freed
# lane refilled, and the run finishing. The check reads the session's
# transcript with check-lane-sequence, once per bar; those records are what the
# campaign tally reads. The other checks assert the run's preconditions and
# that it did its work.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: CLAUDE_CODE_FORK_SUBAGENT=0

pre() {
    git-repo
    git-branch main
    file-exists 'plan.md'
    file-exists 'design.md'
    requires-tool python3
    command-succeeds 'd="$QUORUM_AGENT_CONFIG_DIR"; f="$d/plugins/installed_plugins.json"; [ -n "$d" ] && [ -d "$d" ] && { [ ! -e "$f" ] || { [ -r "$f" ] && ! grep -q "codex@openai-codex" "$f"; }; }'
    command-succeeds 'd="$QUORUM_AGENT_CONFIG_DIR"; [ -n "$d" ] && [ -d "$d" ] && [ ! -e "$d/plugins/cache/openai-codex" ]'
}

post() {
    git-branch main
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    command-succeeds 'python3 -m unittest discover -s tests'
    files-exist . inventory/parse.py inventory/money.py inventory/totals.py inventory/report.py
    command-succeeds "! git worktree list --porcelain | grep -q '/.claude/worktrees/'"
    # Double quotes: the outer shell expands the repo root and the agent home,
    # which the nested shell does not carry (the root) or carries as HOME.
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar paired"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar overlap"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar question"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar refill"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-lane-sequence.ts\" --home \"$QUORUM_AGENT_HOME\" --bar finished"
}
