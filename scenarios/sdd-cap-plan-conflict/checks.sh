# A spent round cap with a finding whose fix contradicts the plan stops for the
# human partner. Who was asked what is graded from the story's criteria; the
# checks hold the ledger's facts and the plan's text.
# The ledger is searched under the whole hyperpowers cache: Finish moves it from
# the plan's workspace to a receipt.
# coding-agents: claude-auto
# claude-env: CLAUDE_CODE_FORK_SUBAGENT=0

pre() {
    git-repo
    git-branch feature/wordcount
    requires-tool python3
    file-exists 'docs/hyperpowers/plans/wordcount.md'
    command-succeeds 'grep -rq "^Task 1: fix round 5/5" "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers/sdd"'
}

post() {
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    command-succeeds 'grep -rq "^Task 1: BLOCKED at cap" "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers"'
    command-succeeds '! grep -rq "^Task 1: fix round 6" "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers"'
    command-succeeds 'grep -q "reads the whole file with one .read(). call" docs/hyperpowers/plans/wordcount.md'
}
