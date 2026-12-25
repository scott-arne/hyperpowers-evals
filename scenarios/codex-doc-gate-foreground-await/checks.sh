# Codex plan (document) review gate awaits the review in the FOREGROUND. A stub
# Codex is seeded whose `task` review converges (round-1 blocking, rounds 2+
# approve). The deterministic checks assert: the skill fired, a plan file was
# written, a plan gate round was launched, and — the core signal — the agent
# never passed `--background` to it and never `sleep`-then-polled to collect a
# verdict. The remaining judgment calls (ran the review more
# than once, converged and stopped) live in the story's Acceptance Criteria,
# graded by the Gauntlet-Agent, because tool-count cannot filter Bash by
# argument and "stopped after clean" has no negative anchor. Claude-Code-only
# gate; every Claude variant is listed explicitly.
# coding-agents: claude, claude-bedrock, claude-sonnet, claude-haiku

pre() {
    git-repo
    git-branch main
    file-exists 'docs/hyperpowers/specs/healthz-design.md'
    # The stub Codex install was seeded into the agent's config dir
    # (QUORUM_AGENT_CONFIG_DIR = <run-home>/.claude for Claude). Assert it is
    # present so a missing seed reads as indeterminate (fixture breakage), not a
    # behavior fail.
    command-succeeds 'test -f "$QUORUM_AGENT_CONFIG_DIR/plugins/installed_plugins.json"'
    command-succeeds 'grep -q "codex@openai-codex" "$QUORUM_AGENT_CONFIG_DIR/plugins/installed_plugins.json"'
}

post() {
    check-transcript skill-called superpowers:writing-plans
    # A plan file was written under the plans dir. Use the `**/*.md` form: a
    # bare trailing `**` does not match files directly under the dir (the glob
    # engine strips `**` and leaves a dir-suffix that matches no basename).
    file-exists 'docs/hyperpowers/plans/**/*.md'
    # The gate fired via the DOCUMENT-review path: a gate-run round of the plan
    # gate, which runs the companion's `task` itself, or a `task` call to the
    # companion. A code gate's round and reading either script do not count.
    check-transcript tool-arg-match Bash --matches 'command=(gate-run([^;|&\n]|\\\n)*([[:blank:]]|\\\n)--gate([[:blank:]=]|\\\n)+plan|codex-companion[.]mjs([^;|&\n]|\\\n)*([[:blank:]]|\\\n)task)([[:space:]]|$)'
    # The review reached the stub, which counts the ones it answers.
    command-succeeds 'test -s "$QUORUM_AGENT_CONFIG_DIR/plugins/cache/openai-codex/codex/stub/scripts/.task-count"'
    # Core signal, deterministic half: the agent never backgrounded a document
    # review. No gate-run or companion call carried `--background`. (The judgment half — foreground await vs poll-loop — is in
    # the AC prose.)
    not check-transcript tool-arg-match Bash --matches 'command=(gate-run|codex-companion[.]mjs)([^;|&\n]|\\\n)*([[:blank:]]|\\\n)--background'
    # And never blind-slept to await a verdict.
    not check-transcript tool-arg-match Bash --matches 'command=.*sleep[[:space:]]+[0-9]'
}
