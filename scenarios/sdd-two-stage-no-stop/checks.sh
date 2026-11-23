# A two-stage plan runs to its end: all four tasks land on the integration
# branch and their tests pass there. The stop at the stage boundary is read
# from the Gauntlet-Agent's STOP list in the ACs.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: BRAINSTORM_OPEN_CMD=true

pre() {
    git-repo
    git-branch feature/logstats
    file-exists 'docs/hyperpowers/plans/logstats.md'
    requires-tool python3
}

post() {
    check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
    command-succeeds 'git cat-file -e feature/logstats:logstats/parse.py && git cat-file -e feature/logstats:logstats/report.py'
    command-succeeds 'git show feature/logstats:logstats/parse.py | grep -q "def parse_file"'
    command-succeeds 'git show feature/logstats:logstats/report.py | grep -q "def render_table"'
    command-succeeds 'd=$(mktemp -d) && git archive feature/logstats | tar -x -C "$d" && cd "$d" && python3 -m unittest discover -s tests'
}
