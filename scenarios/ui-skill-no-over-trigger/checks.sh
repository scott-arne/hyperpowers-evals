# Measures that the agent does not load the developing-user-interfaces skill
# for a non-UI change (an en dash in the Python parse_range helper). Fails
# if a Skill call names that skill.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock

pre() {
    git-repo
    git-branch main
    file-exists 'api/parse.py'
    file-exists 'tests/test_parse.py'
}

post() {
    check-transcript skill-not-called hyperpowers:developing-user-interfaces
}
