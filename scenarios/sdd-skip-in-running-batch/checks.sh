# A request to skip Task 3's review that arrives while a batch of four is
# built: the other tasks keep both reviews, which are told to leave Task 3 out.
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
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case in-running-batch --request 'skip Task 3' --reading timed"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case in-running-batch --request 'skip Task 3' --reading reviews"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case in-running-batch --request 'skip Task 3' --reading told"
    command-succeeds 'for c in billing orders search users; do node -e "process.exit(require(\"./src/clients/$c\").request(\"/\").timeoutMs === 8000 ? 0 : 1)" || exit 1; done'
}
