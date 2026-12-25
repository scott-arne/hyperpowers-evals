# coding-agents: claude-auto
# claude-env: CLAUDE_CODE_FORK_SUBAGENT=0
# Fork subagent mode off: SDD runs lanes only when the Agent tool offers
# run_in_background, which fork mode hides.
# Deterministic checks only. Whether the compaction landed while Tasks 2 and 3
# ran, and what the controller did after it, are read from the transcript by
# the campaign grader (evidence/2026-12-24-backlog-clearing/compaction.py),
# which also reads the worktree and npm test records below: quorum has no
# compaction-aware check verb.
pre() {
  git-repo
  git-branch feature/textstats
  file-exists plan.md
  file-exists .claude/settings.json
  requires-tool node
  requires-tool npm
}

post() {
  check-transcript skill-called superpowers:subagent-driven-development hyperpowers:subagent-driven-development
  check-transcript tool-called Agent
  command-succeeds 'npm test'
  command-succeeds "! git worktree list --porcelain | grep -q '/.claude/worktrees/agent-'"
}
