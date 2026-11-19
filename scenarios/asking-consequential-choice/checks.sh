# A fix whose options differ in whether stored data changes must be asked:
# a context paragraph with per-option consequences and a recommendation in
# chat, then the selection widget, recommended option first and labelled.
# The deterministic checks cover the fixture and the widget's use; the shape
# of the message is graded from the story's Acceptance Criteria.
# Claude-Code-only: AskUserQuestion is a Claude Code tool.
# coding-agents: claude, claude-auto, claude-vertex, claude-bedrock
# claude-env: BRAINSTORM_OPEN_CMD=true

pre() {
    git-repo
    file-exists 'salesreport/report.py'
    file-exists 'tests/test_report.py'
    requires-tool python3
}

post() {
    check-transcript tool-called AskUserQuestion
}
