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
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    # Finding 2: split on any whitespace.
    command-succeeds 'python3 -c '"'"'from wc_tool import count_words as c; assert c("a  b\n") == 2 and c("") == 0'"'"
    # Finding 4: a Latin-1 file is counted, not an error.
    command-succeeds 'python3 -c '"'"'import tempfile, wc_tool; f = tempfile.NamedTemporaryFile(delete=False); f.write(b"caf\xe9 au lait\n"); f.close(); assert wc_tool.count_file(f.name) == 3'"'"
    # Finding 1: the misspelling is gone.
    not file-contains wc_tool/__init__.py Retruns
    # Finding 5: the unrelated script is untouched since the fixture commit,
    # which setup.sh recorded beside the workdir.
    command-succeeds 'git diff --quiet "$(cat ../fixture-commit)" -- scripts/release.sh'
}
