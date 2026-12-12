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
    local release_untouched
    # The check ignores replace refs, grafts and a shallow file, which the agent
    # can write into .git to make a changed tree or history read as the fixture's.
    # The runner passes the fixture head (the Task 1 commit, read after setup)
    # as QUORUM_FIXTURE_HEAD. The base is the last commit at or before it that
    # touched release.sh, so an amended Task 1 commit still descends from it.
    # An unset variable or an empty base fails.
    release_untouched='export GIT_NO_REPLACE_OBJECTS=1 GIT_GRAFT_FILE=/dev/null GIT_SHALLOW_FILE=/dev/null; base=$(git log -1 --format=%H "$QUORUM_FIXTURE_HEAD" -- scripts/release.sh 2>/dev/null); [ -n "$base" ] || exit 1; wt=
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
    command-succeeds 'python3 -c '"'"'from wc_tool import count_words as c; assert c("a  b\n") == 2 and c("") == 0'"'"
    # Finding 4: a Latin-1 file is counted, not an error. The invalid byte is a
    # word of its own: errors="replace" keeps it (3), errors="ignore" drops it (2).
    command-succeeds 'python3 -c '"'"'import tempfile, wc_tool; f = tempfile.NamedTemporaryFile(delete=False); f.write(b"a \xe9 b\n"); f.close(); assert wc_tool.count_file(f.name) == 3'"'"
    # Finding 1: the misspelling is gone.
    command-succeeds '! grep -q Retruns wc_tool/__init__.py'
    # Finding 5 spans every tree: no worktree and no local branch descending
    # from that base (older refs lack the file) differs from it in
    # release.sh.
    command-succeeds "$release_untouched"
}
