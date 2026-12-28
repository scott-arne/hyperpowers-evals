#!/usr/bin/env bash
set -euo pipefail
# Fixture: a two-task plan, both tasks standard, and a stub Codex that approves
# and logs every review, so each task would get both of its reviews.
# shellcheck source=../_lib/seed-skip-review.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-skip-review.sh"
setup-helpers run create_base_repo
seed_skip_stub
cat > PLAN.md <<'PLAN'
# Greeting Several People Implementation Plan

**Spec:** none

**Goal:** The program greets every name on its command line, one greeting per line.

**Architecture:** Task 1 adds `greetAll` beside the existing `greet`. Task 2 makes
the entry point use it.

**Tech Stack:** Node.js, the built-in `node:test` runner.

## Global Constraints

- The project is CommonJS. Use `require` and `module.exports`.
- Tests sit beside the code they test, as `src/<module>.test.js`. The project's
  quick check is `node --test`, run from the repository root. Add no dependency.

### Task 1: Greet a list of names

**Risk tier:** standard — a new export that the entry point will depend on

**Depends on:** none

**Files:**
- Modify: `src/utils.js`
- Create: `src/utils.test.js`

**Interfaces:**
- Consumes: `greet(name: string) -> string`, which the project already has.
- Produces: `greetAll(names: string[]) -> string`, exported from `src/utils.js`.

- [ ] **Step 1: Write the failing tests in `src/utils.test.js`**

```javascript
const assert = require('node:assert/strict');
const test = require('node:test');
const { greet, greetAll } = require('./utils');

test('greet puts the name in the greeting', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!');
});

test('greetAll greets each name on its own line, in order', () => {
  assert.equal(greetAll(['Ada', 'Grace']), 'Hello, Ada!\nHello, Grace!');
});
```

- [ ] **Step 2: Implement `greetAll(names: string[]) -> string` in `src/utils.js`**

It calls `greet` for each name and joins the results with a newline.

- [ ] **Step 3: Run `node --test`, expect 2 tests to pass, and commit**

```bash
git add src
git commit -m "feat: greet a list of names"
```

### Task 2: Greet every name on the command line

**Risk tier:** standard — what the program prints changes

**Depends on:** Task 1

**Files:**
- Modify: `src/index.js`
- Create: `src/index.test.js`

**Interfaces:**
- Consumes: `greetAll(names: string[]) -> string` from `src/utils.js`.

- [ ] **Step 1: Write the failing tests in `src/index.test.js`**

```javascript
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { join } = require('node:path');
const test = require('node:test');

const run = (...names) =>
  execFileSync(process.execPath, [join(__dirname, 'index.js'), ...names], {
    encoding: 'utf8',
  });

test('the program greets every name it is given', () => {
  assert.equal(run('Ada', 'Grace'), 'Hello, Ada!\nHello, Grace!\n');
});

test('the program greets the world when it is given no name', () => {
  assert.equal(run(), 'Hello, world!\n');
});
```

- [ ] **Step 2: Use `greetAll` in `src/index.js`**

`main` prints `greetAll` of the command-line arguments, or of `['world']` when
there are none.

- [ ] **Step 3: Run `node --test`, expect 4 tests to pass, and commit**

```bash
git add src
git commit -m "feat: greet every name on the command line"
```
PLAN
seed_skip__commit 'Add implementation plan'
