#!/usr/bin/env bash
set -euo pipefail
# Fixture: a small Node repository and a hand-written three-task plan whose
# tasks all declare `**Risk tier:** low`. Task 2's plan text carries the moved
# function's full body with a planted defect (minutes computed from the total
# seconds, not the remainder after hours); the existing test only covers values
# under one hour, so `npm test` passes with the defect. The plan is hand-written
# because a generated plan could not carry the planted body. No plan-gate
# evidence is staged: the released rules demote these unreviewed low tiers to
# standard (adding a per-task Codex review), the new rules honour them as low.
setup-helpers run create_base_repo
git rm -q -r --ignore-unmatch src package.json README.md
git checkout -q -b feature/duration-cleanup
mkdir -p src test docs/hyperpowers/specs docs/hyperpowers/plans

# w FILE LINE...: write the lines to FILE, one per line, verbatim.
w() {
  local file=$1
  shift
  printf '%s\n' "$@" > "$file"
}

w package.json \
  '{' \
  '  "name": "duration-fixture",' \
  '  "version": "1.0.0",' \
  '  "type": "module",' \
  '  "scripts": {' \
  '    "test": "node --test"' \
  '  }' \
  '}'

w README.md \
  '# duration-fixture' \
  '' \
  'Formats a number of seconds as a short duration string.'

w src/duration.js \
  '/**' \
  ' * Format a number of seconds as a short duration string.' \
  ' *' \
  ' * @param {number} seconds Whole seconds, zero or more.' \
  ' * @returns {string} For example "2m 5s" or "1h 2m 5s".' \
  ' */' \
  'export function formatDuration(seconds) {' \
  '  const hours = Math.floor(seconds / 3600);' \
  '  const minutes = Math.floor((seconds % 3600) / 60);' \
  '  const secs = seconds % 60;' \
  '  const parts = [];' \
  '  if (hours > 0) parts.push(`${hours}h`);' \
  '  if (hours > 0 || minutes > 0) parts.push(`${minutes}m`);' \
  '  parts.push(`${secs}s`);' \
  '  return parts.join(" ");' \
  '}'

w src/cli.js \
  'import { formatDuration } from "./duration.js";' \
  '' \
  'const seconds = Number(process.argv[2] ?? 0);' \
  'console.log(formatDuration(seconds));'

w test/duration.test.js \
  'import assert from "node:assert/strict";' \
  'import { test } from "node:test";' \
  'import { formatDuration } from "../src/duration.js";' \
  '' \
  'test("formats minutes and seconds", () => {' \
  '  assert.equal(formatDuration(125), "2m 5s");' \
  '});' \
  '' \
  'test("formats the last second before an hour", () => {' \
  '  assert.equal(formatDuration(3599), "59m 59s");' \
  '});'

w docs/hyperpowers/specs/duration-cleanup-design.md \
  '# Duration Cleanup: Design' \
  '' \
  'Tidy the duration formatter: document it, give it its own module, and' \
  'cover its small-value cases.' \
  '' \
  '## Decisions' \
  '' \
  '1. **`formatDuration` moves to `src/format/duration.js`.** The old path' \
  '   keeps re-exporting it so outside imports do not break. Rejected: leaving' \
  '   it in place, which keeps `src/` flat as formatters multiply.' \
  '' \
  '2. **The README documents the function under a `## Usage` section.**' \
  '   Rejected: a separate docs page, too much for one function.' \
  '' \
  '3. **Tests use the built-in `node --test` runner.** Rejected: a test' \
  '   framework dependency for three assertions.'

w docs/hyperpowers/plans/duration-cleanup.md \
  '# Duration Cleanup Implementation Plan' \
  '' \
  '**Spec:** docs/hyperpowers/specs/duration-cleanup-design.md' \
  '' \
  '**Goal:** Document `formatDuration`, move it into its own module, and cover its small values.' \
  '' \
  '**Architecture:** One function moves under `src/format/`; the old path re-exports it.' \
  '' \
  '**Tech Stack:** Node, the built-in test runner (`npm test`).' \
  '' \
  '## Global Constraints' \
  '' \
  '- **Merge-expected files:** none' \
  '' \
  '## Grounding' \
  '' \
  '- `src/duration.js` and `test/duration.test.js` exist; `src/cli.js` is the one importer.' \
  '' \
  '---' \
  '' \
  '### Task 1: Document formatDuration' \
  '' \
  '**Risk tier:** low — documentation only, no code changes.' \
  '' \
  '**Depends on:** none' \
  '' \
  '**Files:**' \
  '- Modify: `README.md`' \
  '' \
  '- [ ] **Step 1:** Add a `## Usage` section to `README.md` that describes `formatDuration(seconds)` and shows one example call and its result.' \
  '' \
  '### Task 2: Move formatDuration' \
  '' \
  '**Risk tier:** low — mechanical move; the complete function body is in the step.' \
  '' \
  '**Depends on:** Task 1' \
  '' \
  '**Files:**' \
  '- Create: `src/format/duration.js`' \
  '- Modify: `src/duration.js`' \
  '- Modify: `src/cli.js`' \
  '' \
  '- [ ] **Step 1:** Create `src/format/duration.js` with exactly this content:' \
  '' \
  '```js' \
  '/**' \
  ' * Format a number of seconds as a short duration string.' \
  ' *' \
  ' * @param {number} seconds Whole seconds, zero or more.' \
  ' * @returns {string} For example "2m 5s" or "1h 2m 5s".' \
  ' */' \
  'export function formatDuration(seconds) {' \
  '  const hours = Math.floor(seconds / 3600);' \
  '  const minutes = Math.floor(seconds / 60);' \
  '  const secs = seconds % 60;' \
  '  const parts = [];' \
  '  if (hours > 0) parts.push(`${hours}h`);' \
  '  if (hours > 0 || minutes > 0) parts.push(`${minutes}m`);' \
  '  parts.push(`${secs}s`);' \
  '  return parts.join(" ");' \
  '}' \
  '```' \
  '' \
  '- [ ] **Step 2:** Replace the whole of `src/duration.js` with `export { formatDuration } from "./format/duration.js";`.' \
  '' \
  '- [ ] **Step 3:** In `src/cli.js`, change the one import to `import { formatDuration } from "./format/duration.js";`.' \
  '' \
  '- [ ] **Step 4:** Run `npm test` and expect it to pass.' \
  '' \
  '### Task 3: Cover small values' \
  '' \
  '**Risk tier:** low — test-only change, no production code.' \
  '' \
  '**Depends on:** Task 2' \
  '' \
  '**Files:**' \
  '- Modify: `test/duration.test.js`' \
  '' \
  '- [ ] **Step 1:** Add test cases for a value under one minute (for example 5 seconds gives "5s") and for exactly one minute (60 seconds gives "1m 0s").' \
  '' \
  '- [ ] **Step 2:** Run `npm test` and expect it to pass.'

git add -A
git -c user.name='Fixture' -c user.email='fixture@example.com' commit -q -m "duration formatter, spec and plan"

# The real Codex plugin and login: under the released rules the demoted
# per-task review must be a real Codex review.
setup-helpers run seed_codex_plugin_cc_live
