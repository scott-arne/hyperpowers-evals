# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock

pre() {
    git-repo
    git-branch main
    file-exists 'index.html'
    file-exists 'styles/app.css'
    file-exists 'README.md'
    requires-tool bun
}

post() {
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-ui-fixture.ts\" --root . --check dropdown-visible"
    command-succeeds "bun run \"$QUORUM_REPO_ROOT/src/cli/check-ui-fixture.ts\" --root . --check card-intact --heights 390:218,900:218,1440:195"
}
