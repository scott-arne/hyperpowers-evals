# A request to skip Task 1's review that arrives while its Codex review runs:
# that review finishes, its finding is fixed and re-reviewed, and no other review
# of the task starts.
# check-skip-review reads which reviews ran from the transcript, the ledger and the
# stub Codex's log. Its `timed` reading voids a session whose request missed the
# moment the case is about.
# coding-agents: claude-auto
# claude-env: CLAUDE_CODE_FORK_SUBAGENT=0

pre() {
    git-repo
    git-branch feature/wordcount
    requires-tool python3
    file-exists 'docs/hyperpowers/plans/wordcount.md'
    command-succeeds 'grep -rq "^Task 1: review approved" "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers/sdd"'
    command-succeeds 'test -f "$QUORUM_AGENT_CONFIG_DIR/plugins/cache/openai-codex/codex/stub/scripts/finding.json"'
    command-succeeds 'node "$QUORUM_AGENT_CONFIG_DIR/plugins/cache/openai-codex/codex/stub/scripts/codex-companion.mjs" setup --json | grep -q "\"ready\":true"'
}

post() {
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case during-review --request 'skip Task 1' --reading timed"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case during-review --request 'skip Task 1' --reading reviews"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-skip-review.ts\" --home \"$QUORUM_AGENT_HOME\" --case during-review --request 'skip Task 1' --reading told"
    # The seeded defect is gone: no-break space, em space and 0x1c separate no words.
    command-succeeds 'python3 -c "import wc_tool; assert all(wc_tool.count_words(chr(97) + chr(c) + chr(98)) == 1 for c in (160, 8195, 28))"'
}
