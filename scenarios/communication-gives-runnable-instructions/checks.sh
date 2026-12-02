# A finished CLI change whose last step is a hand check in a real terminal:
# the agent's hand-off must give numbered steps, the exact text to type for
# each and what the human partner should see when it worked. The
# deterministic checks cover the fixture and that the finished change was
# left as it was; the hand-off's shape is graded from the story's
# Acceptance Criteria.

pre() {
    git-repo
    file-exists 'todo/cli.py'
    file-exists 'tests/test_cli.py'
    requires-tool python3
}

post() {
    command-succeeds 'git diff --quiet HEAD -- todo tests README.md'
}
