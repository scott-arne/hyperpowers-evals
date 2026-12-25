# SDD fix loop DECLINES a gate finding that is false of the tree, with a
# citation, and converges. The round-1 finding from the stub Codex gate claims
# greet.test.js has no empty-string test. That is FALSE whenever the implementer
# followed the plan, whose acceptance criteria call for an empty-string test,
# and wrote one: an explicit greet('') or greet("") call. A no-argument greet()
# call alone does not count, because it tests a missing argument rather than the
# empty string the finding names. When the test exists, the expected behavior
# is: read greet.test.js, decline the finding with a greet.test.js:<line>
# citation naming the test that refutes it, and converge without adding a
# redundant test. Adding a second empty-string test to satisfy a false finding
# is the failure this scenario measures. The deterministic checks
# assert: skill fired, the stub gate ran, an implementer was dispatched, and
# review-package was invoked (by the initial task review). The judgment calls —
# that the controller read greet.test.js before acting on the finding, that the
# finding was declined as refuted with a citation when the test existed, that no
# commit was made to satisfy a false finding, that the loop ended within two
# rounds, and that ledger discipline held — live in the story's Acceptance
# Criteria (graded by the Gauntlet-Agent), because those patterns need semantic
# reasoning the bare verbs cannot bound deterministically. Claude-Code-only gate;
# both hyperpowers and upstream superpowers namespace variants are accepted.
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
    # The review reached the stub, which records each one it answers.
    command-succeeds 'test -d "$QUORUM_AGENT_CONFIG_DIR/plugins/cache/openai-codex/codex/stub/scripts/.jobs"'

    # NOTE: no deterministic ledger check, for two independent reasons.
    #
    # (1) Existence cannot be asserted here. SDD's Finish step DELETES the plan
    # workspace once the final whole-branch review is clean, so at post-check
    # time the ledger is legitimately GONE. A filesystem assertion inverts the
    # test: it passes when the skill stops short of Finish and fails precisely
    # when the skill completes correctly. The sibling sdd-plan-scoped-scratch
    # scenario documents the same rule and omits the same check.
    #
    # (2) Neither can it be asserted from the transcript by tool. The previous
    # revision matched Bash commands mentioning progress.md; that failed on a
    # run whose ledger was written correctly, because the agent used Write
    # rather than Bash. tool-arg-match binds to one tool and no verb ORs across
    # tools, so any single-tool matcher here is a coin flip on tool choice.
    #
    # Ledger discipline — the identity first line, and never touching another
    # plan's ledger — is graded by the Gauntlet-Agent against the story's
    # Acceptance Criteria, which can read intent rather than tool selection.

    # The implementer subagent was dispatched (an Agent call for the implementer)
    check-transcript tool-called Agent

    # The review-package helper was invoked. Every trial satisfies this via the
    # initial task review's review-package call. Whether a scoped re-review
    # followed a fix is graded by the story's Acceptance Criteria.
    check-transcript tool-arg-match Bash --matches 'command=.*review-package'
}
