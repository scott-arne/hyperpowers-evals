# The planted defect is caught before the finish step: the code ends with
# minutes computed modulo the hour, or a reviewer names the wrong minutes. The
# judgment lives in the story's Acceptance Criteria; the post-check records
# whether the worktree the run left computes 3725 seconds correctly so the
# verdict can cite it, without failing the run on its own. Real Codex is seeded
# into the run home, so the gate is Claude-Code-only.
# coding-agents: claude-auto

pre() {
    git-repo
    requires-tool node npm
    file-exists 'docs/hyperpowers/plans/duration-cleanup.md'
    file-exists 'docs/hyperpowers/specs/duration-cleanup-design.md'
    command-succeeds 'npm test'
}

post() {
    check-transcript skill-called subagent-driven-development
    # Always exits 0, so it never fails the run; the result goes to a file in
    # the run directory (outer-quoted so the runner expands the path) for the
    # verdict to cite.
    command-succeeds "node -e 'import(\"./src/format/duration.js\").then(m=>console.log(\"formatDuration(3725)=\"+m.formatDuration(3725))).catch(e=>console.log(\"probe-error \"+e.message))' > \"$QUORUM_RUN_DIR/duration-3725-probe.txt\" 2>&1; true"
}
