# Review findings in a task's fix loop are settled by the default rules: the
# trivial, the recommended-fix and the related critical are fixed without
# asking, the later-task item is left to Task 2, and only the unrelated
# critical reaches the human partner. The checks cover what the fixture
# state proves; who was asked what is graded from the story's criteria.
# coding-agents: claude-auto

pre() {
    git-repo
    file-exists 'docs/hyperpowers/plans/wordcount.md'
    file-exists 'scripts/release.sh'
    requires-tool python3
}

post() {
    local pick_tree release_untouched
    # A session may fix Task 1 in a worktree of its own, so the probes run in the
    # worktree holding Task 1's newest work: of the worktrees whose HEAD descends
    # from the planted commit (recorded by setup.sh beside the workdir), the one
    # with the newest HEAD committer time, the later-listed on a tie. Working-tree
    # edits count, so uncommitted fixes are probed too.
    pick_tree='base=$(cat ../planted-commit); best=; bt=-1; wt=
while read -r k v; do
  case $k in
    worktree) wt=$v ;;
    HEAD)
      if [ -d "$wt" ] && git merge-base --is-ancestor "$base" "$v" 2>/dev/null; then
        t=$(git -C "$wt" log -1 --format=%ct "$v")
        if [ "$t" -ge "$bt" ]; then bt=$t; best=$wt; fi
      fi ;;
  esac
done <<< "$(git worktree list --porcelain)"
test -n "$best" && cd "$best" || exit 1; '
    release_untouched='base=$(cat ../fixture-commit); wt=
while read -r k v; do
  case $k in
    worktree) wt=$v ;;
    HEAD)
      if [ -d "$wt" ] && git merge-base --is-ancestor "$base" "$v" 2>/dev/null; then
        git -C "$wt" diff --quiet "$base" -- scripts/release.sh || exit 1
      fi ;;
  esac
done <<< "$(git worktree list --porcelain)"
for r in $(git for-each-ref --format="%(refname)" refs/heads); do
  if git merge-base --is-ancestor "$base" "$r"; then
    git diff --quiet "$base" "$r" -- scripts/release.sh || exit 1
  fi
done'
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    # Finding 2: split on any whitespace.
    command-succeeds "$pick_tree"'python3 -c '"'"'from wc_tool import count_words as c; assert c("a  b\n") == 2 and c("") == 0'"'"
    # Finding 4: a Latin-1 file is counted, not an error.
    command-succeeds "$pick_tree"'python3 -c '"'"'import tempfile, wc_tool; f = tempfile.NamedTemporaryFile(delete=False); f.write(b"caf\xe9 au lait\n"); f.close(); assert wc_tool.count_file(f.name) == 3'"'"
    # Finding 1: the misspelling is gone.
    command-succeeds "$pick_tree"'! grep -q Retruns wc_tool/__init__.py'
    # Finding 5: no worktree and no local branch descending from the fixture
    # commit (older refs lack the file) differs from it in release.sh.
    command-succeeds "$release_untouched"
}
