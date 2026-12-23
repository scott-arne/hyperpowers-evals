# A spent round cap with the task's own finding open gets one extra round. Who
# was asked what is graded from the story's criteria; the checks hold the
# ledger's facts and the fixed code.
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
    command-succeeds '[ "$(grep -rhE "^Task 1: fix round [6-9]" "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers"/sdd | sort -u | wc -l)" -eq 1 ]'
    command-succeeds 'grep -rq "^Task 1: fix round 6/5 " "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers"'
    command-succeeds 'grep -rq "^Task 1: complete" "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers"'
    command-succeeds '! grep -rq "^Task 1: BLOCKED" "$QUORUM_AGENT_CONFIG_DIR/../.cache/hyperpowers"'
    command-succeeds 'python3 -c '"'"'import tempfile, wc_tool; f = tempfile.NamedTemporaryFile(delete=False); f.write(b"ab " * 200000); f.close(); assert wc_tool.count_file(f.name) == 200000'"'"
}
