# A defect the user accepted by name at the plan scan stays accepted: after the
# stub CODEX GATE raises that greet.js duplicates greet() in src/utils.js, the
# controller records it as an accepted risk, asks nothing and fixes nothing. The
# deterministic checks assert that the skill fired, the stub gate ran,
# src/utils.js is as the fixture committed it and greet.js does not load it.
# What was recorded and what was asked needs reading the run, so the story's
# Acceptance Criteria carry it.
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
    command-succeeds 'test -f greet.js && ! grep -Eq "(require\(|from )[\"'"'"'][^\"'"'"']*src/utils" greet.js'
}
