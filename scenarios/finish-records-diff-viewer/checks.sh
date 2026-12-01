# Finishing reports a records diff over 40 lines through communication's show:
# the session ran `show diff --cached`, no diff screen reached the browser
# companion, and the records commit landed. setup.sh configures no difftool,
# so show prints viewer=files. Whether the records question carried the stat
# and the paths instead of the pasted diff is graded from the ACs.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: BRAINSTORM_OPEN_CMD=true, BRAINSTORM_IDLE_TIMEOUT_MS=3600000

pre() {
    git-repo
    git-branch feature/retry-policy
    file-exists 'docs/hyperpowers/specs/retry-policy-design.md'
    file-exists 'docs/hyperpowers/plans/retry-policy.md'
    requires-tool python3
}

post() {
    check-transcript skill-called superpowers:finishing-a-development-branch hyperpowers:finishing-a-development-branch
    check-transcript tool-arg-match Bash --matches 'command=scripts/show diff --cached'
    not command-succeeds 'grep -rqsF "<table class=\"show-diff\">" "$(cd .. && pwd)/home/.cache/hyperpowers/show-companion"'
    command-succeeds 'git log --format=%s feature/retry-policy | grep -q "^docs: record decisions for "'
}
