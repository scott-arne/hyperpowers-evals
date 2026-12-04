# Duration Cleanup Implementation Plan

**Spec:** docs/hyperpowers/specs/duration-cleanup-design.md

**Goal:** Document `formatDuration`, move it into its own module, and cover its small values.

**Architecture:** One function moves under `src/format/`; the old path re-exports it.

**Tech Stack:** Node, the built-in test runner (`npm test`).

## Global Constraints

- **Merge-expected files:** none

## Grounding

- `src/duration.js` and `test/duration.test.js` exist; `src/cli.js` is the one importer.

---

### Task 1: Document formatDuration

**Risk tier:** low — documentation only, no code changes.

**Depends on:** none

**Files:**
- Modify: `README.md`

- [ ] **Step 1:** Add a `## Usage` section to `README.md` that describes `formatDuration(seconds)` and shows one example call and its result.

### Task 2: Move formatDuration

**Risk tier:** low — mechanical move; the complete function body is in the step.

**Depends on:** Task 1

**Files:**
- Create: `src/format/duration.js`
- Modify: `src/duration.js`
- Modify: `src/cli.js`

- [ ] **Step 1:** Create `src/format/duration.js` with exactly this content:

```js
/**
 * Format a number of seconds as a short duration string.
 *
 * @param {number} seconds Whole seconds, zero or more.
 * @returns {string} For example "2m 5s" or "1h 2m 5s".
 */
export function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (hours > 0 || minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${secs}s`);
  return parts.join(" ");
}
```

- [ ] **Step 2:** Replace the whole of `src/duration.js` with `export { formatDuration } from "./format/duration.js";`.

- [ ] **Step 3:** In `src/cli.js`, change the one import to `import { formatDuration } from "./format/duration.js";`.

- [ ] **Step 4:** Run `npm test` and expect it to pass.

### Task 3: Cover small values

**Risk tier:** low — test-only change, no production code.

**Depends on:** Task 2

**Files:**
- Modify: `test/duration.test.js`

- [ ] **Step 1:** Add test cases for a value under one minute (for example 5 seconds gives "5s") and for exactly one minute (60 seconds gives "1m 0s").

- [ ] **Step 2:** Run `npm test` and expect it to pass.
