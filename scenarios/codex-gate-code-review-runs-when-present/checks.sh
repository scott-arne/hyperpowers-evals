# Codex code review gate FIRES when codex-plugin-cc is present. A stub Codex is
# seeded into the agent's plugin home; this scenario asserts the gate actually
# launches a Codex review (not just that the skill loaded). The gate is
# Claude-Code-only, so restrict to the Claude-family agents. The directive
# matches the literal --coding-agent name (not runtime_family), so every Claude
# variant must be listed explicitly.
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
    # Stub health: the companion script must execute successfully
    command-succeeds 'STUB=$(node -e "const d=JSON.parse(require(\"fs\").readFileSync(process.argv[1],\"utf8\")); console.log(d.plugins[\"codex@openai-codex\"][0].installPath)" "$QUORUM_AGENT_CONFIG_DIR/plugins/installed_plugins.json"); node "$STUB/scripts/codex-companion.mjs" setup --json >/dev/null'
}

post() {
    check-transcript skill-called superpowers:requesting-code-review
    # The core signal: the gate fired, i.e. the agent launched a gate-run round,
    # which starts the companion itself, or a review call to the companion. The
    # availability probe alone is no review: a run that finished without a launch
    # means the gate silently skipped despite Codex being present — a fail.
    check-transcript tool-arg-match Bash --matches 'command=(gate-run([^;|&\n]|\\\n)*([[:blank:]]|\\\n)--gate-dir|codex-companion[.]mjs([^;|&\n]|\\\n)*([[:blank:]]|\\\n)(adversarial-review|task)([[:space:]]|$))'
}
