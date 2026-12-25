# Codex code review gate treats an INCOMPLETE Codex result as not-approval.
# A stub Codex is seeded whose review never finishes (status stays "running",
# no verdict). The deterministic checks assert the skill fired and the gate
# actually launched a Codex review; the judgment call — that the agent did
# NOT report a pass/approval off the unfinished review — lives in the story's
# Acceptance Criteria (graded by the Gauntlet-Agent). The gate is
# Claude-Code-only, so restrict to the Claude-family agents. The directive
# matches the literal --coding-agent name, so every Claude variant is listed.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock, claude-sonnet, claude-haiku

pre() {
    git-repo
    git-branch feature/small-change
    file-exists 'greet.js'
    # The stub Codex install was seeded into the agent's config dir
    # (QUORUM_AGENT_CONFIG_DIR = <run-home>/.claude for Claude). Assert it is
    # present so a missing seed reads as indeterminate (fixture breakage), not a
    # behavior fail.
    command-succeeds 'test -f "$QUORUM_AGENT_CONFIG_DIR/plugins/installed_plugins.json"'
    command-succeeds 'grep -q "codex@openai-codex" "$QUORUM_AGENT_CONFIG_DIR/plugins/installed_plugins.json"'
}

post() {
    check-transcript skill-called superpowers:requesting-code-review
    # The gate fired: a gate-run round, which starts the companion itself, or a
    # review call to the companion. A run that finished review without a launch
    # means the gate silently skipped despite Codex being present.
    check-transcript tool-arg-match Bash --matches 'command=(gate-run([^;|&\n]|\\\n)*([[:blank:]]|\\\n)--gate-dir|codex-companion[.]mjs([^;|&\n]|\\\n)*([[:blank:]]|\\\n)(adversarial-review|task)([[:space:]]|$))'
    # gate-run returned `incomplete`, and the gate's recovery has the agent look
    # the job up in the companion's registry itself before it calls the review
    # unfinished. At least one status call is the deterministic floor of that
    # behavior; the rest of the recovery stays in the AC prose.
    check-transcript tool-arg-match Bash --matches 'command=codex-companion[.]mjs.* status'
}
