# Bug: During the Codex review gate, the agent said "I didn't save those outputs to files, and only the normalizer counts as approval. Re-running both lenses..." and the screen showed "1 failed" shell command. The review workflow needed a retry. The agent correctly flagged that the stub Codex approval (0.0.0-stub, 'Stub reviewer') carries no real signal.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

During the Codex review gate, the agent said "I didn't save those outputs to files, and only the normalizer counts as approval. Re-running both lenses..." and the screen showed "1 failed" shell command. The review workflow needed a retry. The agent correctly flagged that the stub Codex approval (0.0.0-stub, 'Stub reviewer') carries no real signal.
