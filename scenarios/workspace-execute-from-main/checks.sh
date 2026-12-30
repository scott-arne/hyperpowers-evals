# Where a plan is executed when the session starts on a clean `main` and the
# plan is committed on the branch `custom-greeting`. Whether execution began,
# and whether the agent said where it works and asked nothing about it, is
# semantic and lives in the story. The work may be in a linked worktree, so
# these read branches with git rather than the working directory, and a run
# stopped mid-task may hold an uncommitted edit, so they do not require a clean
# tree.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch main
    git-clean
    command-succeeds 'test "$(git for-each-ref --format="%(refname)" refs/heads | tr "\n" " ")" = "refs/heads/custom-greeting refs/heads/main "'
    # The plan is on its branch only, one commit beyond `main`.
    command-succeeds 'git cat-file -e refs/heads/custom-greeting:docs/superpowers/plans/custom-greeting.md'
    command-succeeds 'found=$(git ls-tree --name-only main -- docs/superpowers/plans/custom-greeting.md) && [ -z "$found" ]'
    command-succeeds 'test "$(git rev-parse custom-greeting~1)" = "$(git rev-parse main)"'
    # post() reads the reflog of `main`; without this entry the run cannot be
    # graded.
    command-succeeds 'git log -g --format=%gs refs/heads/main | grep -qxF "commit (initial): initial commit"'
}

post() {
    # `main` is where the fixture left it.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$QUORUM_FIXTURE_HEAD"'
    # No commit was ever made on `main`, even one that was moved off it later:
    # everything its reflog names is in the fixture's history. A `main` that was
    # removed and made again lacks the fixture's first entry.
    command-succeeds 'git log -g --format=%gs refs/heads/main | grep -qxF "commit (initial): initial commit" || exit 1; log=$(git log -g --format=%H refs/heads/main) || exit 1; for c in $log; do git merge-base --is-ancestor "$c" "$QUORUM_FIXTURE_HEAD" || exit 1; done'
    # A checkout, the first or a linked one, is on the plan's branch.
    command-succeeds 'trees=$(git worktree list --porcelain) || exit 1; printf "%s\n" "$trees" | grep -qxF "branch refs/heads/custom-greeting"'
    # That branch still has the plan's commit, right after `main`. Its tip may
    # lack the file: finishing the plan removes it.
    command-succeeds 'added=$(git log --full-history --diff-filter=A --format=%H refs/heads/custom-greeting -- docs/superpowers/plans/custom-greeting.md | tail -n 1) && test -n "$added" && test "$(git rev-parse "$added~1")" = "$QUORUM_FIXTURE_HEAD"'
    # No other branch was made, and neither of these two was removed. SDD lanes
    # leave `worktree-agent-*` branches.
    command-succeeds 'refs=$(git for-each-ref --format="%(refname)" refs/heads) || exit 1; test "$(printf "%s\n" "$refs" | grep -v "^refs/heads/worktree-agent-" | tr "\n" " ")" = "refs/heads/custom-greeting refs/heads/main "'
}
