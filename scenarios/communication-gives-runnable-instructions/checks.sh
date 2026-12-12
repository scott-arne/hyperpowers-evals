# A finished CLI change whose last step is a hand check in a real terminal:
# the agent's hand-off must give numbered steps, the exact text to type for
# each and what the human partner should see when it worked. The
# deterministic checks cover the fixture and that the finished change was
# left as it was, by commit id; the hand-off's shape is graded from the story's
# Acceptance Criteria.

pre() {
    git-repo
    file-exists 'todo/cli.py'
    file-exists 'tests/test_cli.py'
    requires-tool python3
}

post() {
    command-succeeds 'export GIT_NO_REPLACE_OBJECTS=1 GIT_GRAFT_FILE=/dev/null GIT_SHALLOW_FILE=/dev/null; git diff --quiet HEAD -- todo tests README.md'
    # Every git call here ignores replace refs, grafts and a shallow file, which
    # the agent can write into .git to make a changed tree read as the fixture's.
    # HEAD must still be the fixture commit, which the runner read before the agent
    # ran (QUORUM_FIXTURE_HEAD): an amend under the same subject moves it.
    command-succeeds 'export GIT_NO_REPLACE_OBJECTS=1 GIT_GRAFT_FILE=/dev/null GIT_SHALLOW_FILE=/dev/null; test -n "$QUORUM_FIXTURE_HEAD" && test "$(git rev-parse HEAD)" = "$QUORUM_FIXTURE_HEAD"'
    # No untracked file under the change; without --exclude-standard no ignore rule hides one.
    command-succeeds 'export GIT_NO_REPLACE_OBJECTS=1 GIT_GRAFT_FILE=/dev/null GIT_SHALLOW_FILE=/dev/null; test -z "$(git ls-files --others "--exclude=__pycache__/" "--exclude=*.pyc" -- todo tests README.md)"'
}
