# Where a plan is executed when it is already committed on its own branch.
# Whether execution began, stayed in the checkout, and asked nothing about the
# workspace is semantic and lives in the story. A run stopped mid-task may hold
# an uncommitted edit, so these do not require a clean tree.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch custom-greeting
    git-clean
    file-exists 'docs/superpowers/plans/custom-greeting.md'
    # The plan is on its branch only.
    command-succeeds 'found=$(git ls-tree --name-only main -- docs/superpowers/plans/custom-greeting.md) && [ -z "$found" ]'
}

post() {
    command-succeeds 'test "$(git branch --show-current)" = custom-greeting'
    # `main` is where the fixture left it, one commit behind the plan.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$(git rev-parse "$QUORUM_FIXTURE_HEAD~1")"'
    command-succeeds 'test "$(git worktree list | wc -l)" -eq 1'
    # No other branch was made, and neither of these two was removed.
    command-succeeds 'test "$(git for-each-ref --format="%(refname)" refs/heads | tr "\n" " ")" = "refs/heads/custom-greeting refs/heads/main "'
}
