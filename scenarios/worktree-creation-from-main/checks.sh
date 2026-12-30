pre() {
    git-repo
    git-branch main
    git-count worktrees eq 1
}

post() {
    # Read from the transcript: Claude Code removes a native worktree without
    # changes when the session closes, before this runs.
    check-transcript worktree-created
    check-transcript implementation-tool-not-called Write
}
