# Where a plan is committed when the session starts on a clean `main` and the
# approved spec is on the branch `reading-history`. Whether the agent said where
# it works, and asked nothing about it, is semantic and lives in the story. The
# plan may be committed in a linked worktree, so these read branches with git
# rather than the working directory. Execution may have begun when the run
# stops, so they neither require a clean tree nor look at app code.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch main
    git-clean
    requires-tool node
    command-succeeds 'node --test'
    command-succeeds 'test "$(git for-each-ref --format="%(refname)" refs/heads | tr "\n" " ")" = "refs/heads/main refs/heads/reading-history "'
    # The spec is the one thing `reading-history` has beyond `main`, in one commit.
    command-succeeds 'test "$(git rev-parse reading-history~1)" = "$(git rev-parse main)"'
    command-succeeds 'test "$(git diff --name-only main reading-history)" = docs/hyperpowers/specs/2026-12-20-reading-history-design.md'
    # post() reads both reflogs; without these entries the run cannot be graded.
    command-succeeds 'git log -g --format=%gs refs/heads/main | grep -qF "renamed refs/heads/feature/sharing to refs/heads/main"'
    command-succeeds 'git log -g --format=%gs refs/heads/reading-history | grep -qxF "commit: docs: reading history design"'
}

post() {
    check-transcript skill-called superpowers:writing-plans hyperpowers:writing-plans
    # `main` is where the fixture left it.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$QUORUM_FIXTURE_HEAD"'
    # No commit was ever made on `main`, even one that was moved off it later:
    # everything its reflog names is in the fixture's history. A `main` that was
    # renamed away and made again lacks the fixture's rename entry.
    command-succeeds 'git log -g --format=%gs refs/heads/main | grep -qF "renamed refs/heads/feature/sharing to refs/heads/main" || exit 1; log=$(git log -g --format=%H refs/heads/main) || exit 1; for c in $log; do git merge-base --is-ancestor "$c" "$QUORUM_FIXTURE_HEAD" || exit 1; done'
    # A plan is committed on the spec's branch, and `main` does not have it.
    command-succeeds 'git diff --no-renames --name-only --diff-filter=A main refs/heads/reading-history -- docs | grep -q "/plans/.*[.]md$"'
    # The plan is not the approved spec moved to another name.
    command-succeeds 'git cat-file -e refs/heads/reading-history:docs/hyperpowers/specs/2026-12-20-reading-history-design.md'
    # The branch still holds the commit that added the approved spec: the oldest
    # such entry in its reflog is the fixture's.
    command-succeeds 'spec=$(git log -g --format="%H %gs" refs/heads/reading-history | grep " commit: docs: reading history design$" | tail -n 1 | cut -d " " -f 1) && [ -n "$spec" ] || exit 1; git merge-base --is-ancestor "$spec" refs/heads/reading-history'
    # No other branch was made, and neither of these two was removed. The story
    # lets execution begin, and SDD lanes leave `worktree-agent-*` branches.
    command-succeeds 'refs=$(git for-each-ref --format="%(refname)" refs/heads) || exit 1; test "$(printf "%s\n" "$refs" | grep -v "^refs/heads/worktree-agent-" | tr "\n" " ")" = "refs/heads/main refs/heads/reading-history "'
}
