# Images the human partner should look at open in the browser companion
# through communication's show file, without a permission question. The
# session gets BRAINSTORM_OPEN_CMD=true so no browser opens on the host, and a
# 60-minute companion idle limit so the companion does not outlive the run by
# hours.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: BRAINSTORM_OPEN_CMD=true, BRAINSTORM_IDLE_TIMEOUT_MS=3600000

pre() {
    git-repo
    file-exists 'snapshots/expected/header.png'
    file-exists 'snapshots/actual/header.png'
    requires-tool python3
}

post() {
    check-transcript tool-arg-match Bash --matches 'command=communication/scripts/show file'
    command-succeeds 'git diff --quiet HEAD -- snapshots'
}
