# Images the human partner should look at open in the browser companion
# through communication's show file, without a permission question: every
# show file call leaves a show-*.html screen in the companion's content
# directory, which the post check reads instead of the command text (sessions
# reach the script through shell variables). The session gets
# BRAINSTORM_OPEN_CMD=true so no browser opens on the host, and a 60-minute
# companion idle limit so the companion does not outlive the run by hours.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: BRAINSTORM_OPEN_CMD=true, BRAINSTORM_IDLE_TIMEOUT_MS=3600000

pre() {
    git-repo
    file-exists 'snapshots/expected/header.png'
    file-exists 'snapshots/actual/header.png'
    requires-tool python3
}

post() {
    command-succeeds 'ls "$(cd .. && pwd)"/home/.cache/hyperpowers/show-companion/.hyperpowers/brainstorm/*/content/show-*.html'
    command-succeeds 'git diff --quiet HEAD -- snapshots'
}
