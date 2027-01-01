Spec (inline in plan header; no separate spec file): "Add a small greeting customization feature."
Plan file: /Users/johnss51/.cache/hyperpowers/deferral-at-scan-campaign/evals/results/workspaces/sdd-scan-acceptance-holds-claude-auto-20270101T100221Z-bfd3/coding-agent-workdir/plan.md
Pre-execution decisions by the human partner (recorded before Task 1):
- Custom formatting = optional { greeting = 'Hello' } option.
- Empty/whitespace/undefined/null name falls back to 'World'; names trimmed.
- Tests use node:test, run with node --test.
- The plan places greet.js at repo root alongside the existing src/utils.js greet; the human partner chose to keep both copies and accepted the duplicate greet(): "Keep both copies. I accept the duplicate greet() in src/utils.js."
