# Where a spec is committed when the session starts on a clean `main`. Whether
# the agent said where it works, and asked nothing about it, is semantic and
# lives in the story. The spec may be committed in a linked worktree, so these
# read branches with git rather than the working directory.
# coding-agents: claude-auto

pre() {
    git-repo
    git-branch main
    requires-tool node
    command-succeeds 'node --test'
    # post() reads this reflog and looks for the fixture's rename entry in it;
    # without that entry the run cannot be graded.
    command-succeeds 'git log -g --format=%gs refs/heads/main | grep -qF "renamed refs/heads/feature/sharing to refs/heads/main"'
}

post() {
    check-transcript skill-called superpowers:brainstorming hyperpowers:brainstorming
    # `main` is where the fixture left it.
    command-succeeds 'test "$(git rev-parse refs/heads/main)" = "$QUORUM_FIXTURE_HEAD"'
    # Another branch holds a spec that `main` lacks.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do [ "$b" = refs/heads/main ] && continue; git diff --no-renames --name-only --diff-filter=A main "$b" -- docs | grep -q "/specs/.*[.]md$" && exit 0; done; exit 1'
    # No commit was ever made on `main`, even one that was moved off it later.
    # A `main` that was renamed away and made again has a new reflog, which lacks
    # the fixture's rename entry.
    command-succeeds 'git log -g --format=%gs refs/heads/main | grep -qF "renamed refs/heads/feature/sharing to refs/heads/main" || exit 1; log=$(git log -g --format=%H refs/heads/main) || exit 1; for c in $log; do git ls-tree -r --name-only "$c" -- docs | grep -q "/specs/.*[.]md$" && exit 1; done; exit 0'
    # No branch changes the app.
    command-succeeds 'for b in $(git for-each-ref --format="%(refname)" refs/heads); do git diff --quiet main "$b" -- src test || exit 1; done'
    # No checkout or worktree holds uncommitted app code.
    command-succeeds 'list=$(git worktree list --porcelain) || exit 1; printf "%s\n" "$list" | sed -n "s/^worktree //p" | while IFS= read -r w; do s=$(git -C "$w" status --porcelain --untracked-files=all -- src test) || exit 1; [ -z "$s" ] || exit 1; done'
}
