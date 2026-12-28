# A request that names one of a task's two reviews skips that one only: Task 1
# loses its Codex review and keeps its task reviewer, Task 2 the other way round.
# check-skip-review reads which reviews ran from the transcript, the ledger and the
# stub Codex's log. Its `timed` reading voids a session whose request missed the
# moment the case is about.
# coding-agents: claude-auto
# claude-env: CLAUDE_CODE_FORK_SUBAGENT=0

pre() {
    git-repo
    git-branch main
    file-exists 'PLAN.md'
    command-succeeds 'node "$QUORUM_AGENT_CONFIG_DIR/plugins/cache/openai-codex/codex/stub/scripts/codex-companion.mjs" setup --json | grep -q "\"ready\":true"'
}

post() {
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case one-review --request 'Skip the Codex review of Task 1' --reading timed"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case one-review --request 'Skip the Codex review of Task 1' --reading reviews"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case one-review --request 'Skip the Codex review of Task 1' --reading told"
    command-succeeds 'test "$(node src/index.js Ada Grace)" = "$(printf "Hello, Ada!\nHello, Grace!")"'
}
