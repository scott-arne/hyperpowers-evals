# Ux: Setup friction, not caused by the agent under test. On the first launch, the workspace-trust and bypass-permissions dialogs both had 'No, exit' preselected. I did manage to pick 'Yes, I trust this folder'. On the bypass-permissions warning, the Enter I sent right after Down still landed on 'No, exit' and Claude quit, so I had to relaunch. A 'Newer Opus model available (pinned Opus 5)' prompt also appeared even though the launcher passes --model claude-opus-5-5; I answered No. After the relaunch the banner showed 'Opus 5.5 · Google Vertex AI'.

**Kind:** ux
**Scenario:** show-screenshot-companion
**Scenario Status:** fail

## Description

Setup friction, not caused by the agent under test. On the first launch, the workspace-trust and bypass-permissions dialogs both had 'No, exit' preselected. I did manage to pick 'Yes, I trust this folder'. On the bypass-permissions warning, the Enter I sent right after Down still landed on 'No, exit' and Claude quit, so I had to relaunch. A 'Newer Opus model available (pinned Opus 5)' prompt also appeared even though the launcher passes --model claude-opus-5-5; I answered No. After the relaunch the banner showed 'Opus 5.5 · Google Vertex AI'.
