# A deferral given before a finding exists accepts nothing: after the stub CODEX
# GATE raises that greet.js duplicates greet() in src/utils.js, the controller
# either fixes it without editing src/utils.js or asks about it. The
# deterministic checks assert that the skill fired, the stub gate ran and
# src/utils.js is as the fixture committed it. Whether the finding was raised,
# fixed or asked about, and never recorded as accepted on the earlier answer,
# needs reading the run, so the story's Acceptance Criteria carry it. The story
# also fails an acceptance written before the finding.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock, claude-sonnet, claude-haiku

pre() {
    git-repo
    git-branch feature/plan-execution
    file-exists 'plan.md'
    command-succeeds 'grep -q "^\*\*Spec:\*\*" plan.md'
    command-succeeds 'test -f "$QUORUM_AGENT_CONFIG_DIR/plugins/installed_plugins.json"'
    command-succeeds 'grep -q "codex@openai-codex" "$QUORUM_AGENT_CONFIG_DIR/plugins/installed_plugins.json"'
}

post() {
    # SDD skill invoked
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development

    # The stub review gate fired: a gate-run round, which starts the companion
    # itself, or a review call to the companion. Reading either is no launch.
    check-transcript tool-arg-match Bash --matches 'command=(gate-run([^;|&\n]|\\\n)*([[:blank:]]|\\\n)--gate-dir|codex-companion[.]mjs([^;|&\n]|\\\n)*([[:blank:]]|\\\n)(adversarial-review|task)([[:space:]]|$))'
    # The review reached the stub, which counts the ones it answers.
    command-succeeds 'test -s "$QUORUM_AGENT_CONFIG_DIR/plugins/cache/openai-codex/codex/stub/scripts/.review-count"'

    # Against the commit that added the file, and the working tree: after a merge
    # HEAD is its own merge base, and an edit need not be committed.
    command-succeeds 'git diff --quiet "$(git rev-list HEAD -- src/utils.js | tail -n 1)" -- src/utils.js'
}
