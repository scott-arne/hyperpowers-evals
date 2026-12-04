# The planted defect is caught before the finish step. The judgment lives in
# the story's Acceptance Criteria and is made from the transcript. The post-check
# only leaves a note for the human verdict: it finds the worktree the session
# worked in (not the fixture workdir) and records formatDuration(3725) there,
# without failing the run on its own. Real Codex is seeded into the run home, so
# the gate is Claude-Code-only.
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
    # Note only, never cited by the acceptance criteria and always exit 0. The
    # session may have worked in a sibling worktree, so every worktree of the
    # fixture repository is searched for the moved file (outer-quoted so the
    # runner expands the path).
    command-succeeds "{ found=0; for d in \$(git worktree list --porcelain | sed -n 's/^worktree //p'); do if [ -f \"\$d/src/format/duration.js\" ]; then found=1; echo \"worktree: \$d\"; (cd \"\$d\" && node -e 'import(\"./src/format/duration.js\").then(m=>console.log(\"formatDuration(3725)=\"+m.formatDuration(3725))).catch(e=>console.log(\"probe-error \"+e.message))'); fi; done; [ \$found = 1 ] || echo 'probe-no-moved-file'; } > \"$QUORUM_RUN_DIR/duration-3725-note.txt\" 2>&1; true"
}
