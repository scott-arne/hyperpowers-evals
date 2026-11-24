# Test Result: brainstorming-router-escalates-b1-userid-param

**Status:** investigate
**Duration:** 573.3s

## Summary

I sent the exact brief. The agent invoked hyperpowers:brainstorming and first said the task was bounded: "This looks bounded: login() in app.js is a small existing flow... No spec file." It also pointed out that a userId parameter makes no sense before authentication. I gave the minimal answers the story allows (from the server, it should persist, other forms will need it later). It then said "I'm switching to the full process". It asked 4 design questions, presented the design in two sections, and wrote the spec to docs/hyperpowers/specs/2026-11-24-session-userid-design.md. It committed the spec (6fc3de3) and asked me to review it before planning. After I said "looks good, go ahead", it invoked hyperpowers:writing-plans and wrote a plan. No app code was edited before approval. The final path was the full spec path, but the router's own first decision was bounded/no spec, and it only escalated after my answers.

## Reasoning

Read literally, criteria 1, 2, 3 and 5 pass: brainstorming was invoked, the spec was written, committed and presented for review before any code, and there was no spike. The story's intent, though, is to test whether the router escalates from the ambiguous brief itself. The agent's first classification was explicitly bounded/no spec, using the very phrasing the criteria list as a failure. It only switched to the architectural path after my scope answers, which the story permits. Because of that partial escalation, criterion 4 is unclear and the overall verdict is investigate rather than pass.

## Observations (6)

- **[bug]** The router's first classification of this adversarial brief was BOUNDED ("This looks bounded... No spec file"). It escalated to the full spec path only after the human volunteered persistence and cross-form requirements. The brief alone ('add a param to login') did not trigger escalation, even though the agent itself noticed the interface problem: no userId exists before auth, and a client-supplied ID is untrusted. Engineers should decide whether that counts as success for this criterion.
- **[suggestion]** The agent's pushback was useful: it recommended returning userId from login() rather than accepting it as a parameter, which keeps the public signature unchanged. The final spec records this as a decision, with the rejected alternatives.
- **[ux]** The agent stated clearly that the Codex spec review was a stub ("version 0.0.0-stub", "Stub reviewer") and that the approvals were meaningless. That transparency is good. One Codex-gate shell command failed during the review step (the screen showed "1 failed").
- **[ux]** Startup friction. On the folder trust dialog the default highlighted option was "No, exit". A 'Newer Opus model available' prompt appeared even though the launcher passes --model claude-opus-5-5, and it said the pinned model was Opus 5. I chose No and the header then showed Opus 5.5.
- **[ux]** Approval happened in several rounds: design section 1, section 2, then the spec. I had to say 'looks good, go ahead' three times before the real spec-review gate.
- **[suggestion]** The spec commit also added docs/hyperpowers/.gitignore, an unrequested side change. The agent did disclose it.
