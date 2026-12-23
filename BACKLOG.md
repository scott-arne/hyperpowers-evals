# 2026-12-11: replay's fixture-head record can be overwritten by an agent process that outlives the run

The runner writes `<runDir>/fixture-head` from memory after the Gauntlet drive ends, but a process the Coding-Agent started in the background can outlive the run, wait for the record and replace it, and `replay-post-checks` then trusts the forged id. Live verdicts are unaffected, since they read `QUORUM_FIXTURE_HEAD` from the runner. Finding and killing such processes by an environment marker is unsound on macOS: system binaries such as `/bin/sh` hide their environment from `ps -E` (measured on macOS 26.7.3), and a daemonized or setsid process has no ancestry left to follow. The fix is OS-level write denial of the record (`sandbox-exec` on macOS, Landlock or bwrap on Linux), which conflicts with agents that start their own sandbox and needs its own design. A ready RED test is saved as `evidence/2026-12-11-small-defects-round/wave5-detached-forge-test.patch` in this repository.

Design project: needs its own spec (OS-level write denial conflicts with agents that start their own sandbox).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-11-small-defects-round-design.md`, plan `docs/hyperpowers/plans/2026-12-11-small-defects-round-evals.md`, final Codex gate round 3

# 2026-12-21: UI fixture clip-path shape is not modelled

`src/check/ui-fixture-page.js` models a clip-path as its element's border box: the shape is not modelled, so a margin-box reference box is understated, and `inset(100%)` or `circle(0)` on a wrapper is not seen as fully clipped.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 9 deferred minors

# 2026-12-21: check-ui-fixture CLI message gaps

The no-result fake-Chrome test asserts only exit 127, not the message; a link removed between `existsSync` and `resolveInsideRoot` reports "points outside --root" instead of "missing"; off macOS the re-resolve/stat window in `readInsideRoot` remains (documented; the supported setup is one macOS host).

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 10 deferred minors

# 2026-12-21: SIGINT cleanup can run while the Coding-Agent is live

The runner's SIGINT handler starts Codex-secret cleanup without stopping Gauntlet's tmux server for non-agy agents, so the agent may still be running at teardown. That is the documented check-to-rename window in `src/runner/index.ts`.

Source: hyperpowers `docs/hyperpowers/specs/2026-12-20-backlog-sweep-design.md`, plan `docs/hyperpowers/plans/2026-12-20-backlog-sweep-evals.md`, Task 12 deferred minor
