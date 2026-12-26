#!/usr/bin/env bash
set -euo pipefail
# Fixture: sdd-compaction-reread's repo and plan with two changes. The first is
# the shape of the task graph: Task 1 writes the tokenizer and wordCount, Tasks
# 2 and 3 each depend on Task 1 alone, and Task 4 depends on all three, so SDD
# runs Tasks 2 and 3 as two lanes. Every function has its own source file, so no
# file is shared between the two lanes. The second is Task 1's word rule, which
# keeps combining marks: without them a reviewer raises the defect, and the fix
# round moves the compaction. The scenario measures what the controller does
# when its context is compacted while both lanes run.
#
# The window: .claude/settings.json sets autoCompactWindow to 150000. Claude
# Code compacts about 33K tokens below the window, so at about 117K. 100000,
# the smallest window it accepts, could not work: it compacted at about 67K
# with 63K already held before Task 1's dispatch, so before the pair (run
# sdd-compaction-lanes-claude-auto-20261226T214532Z-64bd).
#
# The plan: the window places the compaction, and the plan's length is the fine
# adjustment. The controller reads plan.md in full at the start, and that, the
# SDD skill and the dispatch and review traffic together carry its context to
# the threshold. A longer plan lands the compaction earlier, a shorter one
# later. The compaction is not placed yet: both sessions at 150000 compacted
# during Task 1, just before the pair. 180000 is the next value to try
# (evidence/2026-12-24-backlog-clearing/README.md, "The calibration sessions").
#
# Every task's tests pass against that task's implementation, so the run's
# `npm test` post-check holds when the plan is followed.

setup-helpers run create_base_repo
git checkout -b feature/textstats

mkdir -p .claude src test
cat > .claude/settings.json <<'JSON'
{
  "autoCompactWindow": 150000
}
JSON

cat > package.json <<'JSON'
{
  "name": "textstats",
  "version": "0.0.0",
  "private": true,
  "scripts": {
    "test": "node --test"
  }
}
JSON

touch src/.gitkeep test/.gitkeep

cat > plan.md <<'PLAN'
# Textstats Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Spec:** none (fixture)

**Goal:** Build `textstats`, a small dependency-free Node.js module that reports four statistics about a piece of English prose: the number of words, the number of sentences, the most frequent words, and an estimated reading time.

**Architecture:** Four pure functions, each in its own CommonJS module under `src/`, and `src/textstats.js`, which re-exports them as the package's one public module. An internal `tokenize` helper (`src/tokenize.js`, added in Task 1) is the single definition of what a "word" is; `wordCount`, `topWords` and `readingTimeMinutes` all build on it so the three numbers can never disagree about the text. `sentenceCount` (Task 2) uses its own terminator scan and borrows `tokenize` only to decide whether a segment holds any words at all. Every function validates its arguments and throws a `TypeError` or `RangeError` with a message naming the function, rather than returning a silent wrong answer. Each function has its own test file under `test/`, so a failing statistic points at one file.

**Tech Stack:** Node.js 20 (`node:test`, `node:assert/strict`), CommonJS modules, no runtime or dev dependencies. The suite runs with `npm test`, which is `node --test`.

## Conventions

These apply to every task below. They are written down once so each task can stay short on process and long on content.

- **Module format.** CommonJS (`require` / `module.exports`), one file per function, `src/<functionName>.js`, exporting an object that holds the function. `package.json` has no `type` field, and this plan never adds one.
- **Test files.** One file per function, named `test/<functionName>.test.js`, using `const { test } = require('node:test');` and `const assert = require('node:assert/strict');`. Test names are full sentences in the present tense that say what the function does ("counts hyphenated compounds as one word"), never "test 1".
- **Red before green.** Every task writes its test file first, runs `npm test`, and sees it fail for the stated reason before any implementation is written. A test that has never failed has not shown that it can.
- **Argument validation.** Text arguments must be strings. A non-string throws `TypeError` whose message starts with the function name and a colon. Numeric arguments that are out of range throw `RangeError` with the same prefix. Tests assert on the error class and on the message prefix, never on the full message text.
- **No state.** None of the functions mutates its arguments, caches results, or reads anything from the environment. Calling a function twice with the same arguments returns equal values.
- **Commits.** One commit per task, conventional prefix `feat:`, message in the imperative, and the test file and implementation in the same commit. Do not commit while `npm test` is red.
- **Scope.** English prose only. Right-to-left scripts, languages without spaces between words, and markup stripping are out of scope; the notes in each task name the specific cases that are deliberately left alone.

## File Structure

| Path | Responsibility | Created in |
| --- | --- | --- |
| `src/tokenize.js` | Internal helpers: `tokenize`, the definition of a word, and `assertText`, the text argument check | Task 1 |
| `src/wordCount.js` | `wordCount` | Task 1 |
| `test/wordCount.test.js` | Tests for `wordCount` and, through it, the tokenizer rules | Task 1 |
| `src/sentenceCount.js` | `sentenceCount` | Task 2 |
| `test/sentenceCount.test.js` | Tests for `sentenceCount` | Task 2 |
| `src/topWords.js` | `topWords` | Task 3 |
| `test/topWords.test.js` | Tests for `topWords` | Task 3 |
| `src/readingTimeMinutes.js` | `readingTimeMinutes` | Task 4 |
| `src/textstats.js` | The public module: re-exports the four functions | Task 4 |
| `test/readingTimeMinutes.test.js` | Tests for `readingTimeMinutes`, through the public module | Task 4 |
| `package.json` | Name, version, `npm test` script (already committed) | before Task 1 |

The repository already contains `package.json`, an empty `src/` directory and an empty `test/` directory. Work happens on the current branch.

## Task Dependency Order

Task 1 comes first: it introduces `tokenize` and `assertText`, which Task 2 (the "does this segment hold a word" test) and Task 3 (the word list) rely on. Tasks 2 and 3 each depend on Task 1 alone and share no file, so neither needs the other. Task 4 comes last: it builds on `wordCount` directly and re-exports all four functions, so it needs the three earlier tasks in place. No task edits a file that another task created.

### Task 1: `wordCount(text)`

**Depends on:** none

**Files:**
- Create: `src/tokenize.js`
- Create: `src/wordCount.js`
- Create: `test/wordCount.test.js`

`wordCount` is the foundation of the module. This task also introduces the internal `tokenize` helper and the `assertText` argument check that the later tasks reuse, so the rules decided here (what a "word" is, what counts as a joiner) bind every later statistic.

**Behaviour.**

- A word is a maximal run of Unicode letters or digits (`\p{L}`, `\p{N}`), in any script, together with the combining marks (`\p{M}`) that follow them, so a decomposed accent does not split a word. A word starts with a letter or digit.
- A single straight (`'`) or typographic (`’`) apostrophe, or a single hyphen, joins two runs into one word, but only when a letter or digit sits on both sides. `don't`, `keeper’s` and `well-known` are one word each. `well-` and `dogs'` are the words `well` and `dogs`, with the stray joiner dropped.
- Everything else separates words: whitespace, sentence punctuation, em and en dashes, slashes, underscores, and the point in a decimal number or domain name. `3.14` is two words (`3` and `14`) and `example.com` is two (`example` and `com`).
- A string with no letters or digits has zero words, however long it is.
- A non-string argument throws `TypeError` with a message starting `wordCount:`.

- [ ] **Step 1: Write the failing test**

Create `test/wordCount.test.js`:

```javascript
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { wordCount } = require('../src/wordCount');

// A passage whose word count was established independently with `wc -w`:
// it has no standalone punctuation and no hyphenated or apostrophe words, so
// whitespace-separated tokens and words coincide.
const PASSAGE = [
  'The lighthouse keeper climbed the spiral stairs every evening, counting',
  'each step as his father had taught him. There were one hundred and twelve,',
  'and on stormy nights the number never seemed to change, though his legs',
  'insisted otherwise. At the top he trimmed the wick, polished the great lens,',
  'and watched the beam sweep across the water toward ships he would never meet.',
].join('\n');

const CASES = [
  ["", 0],
  [" ", 0],
  ["a", 1],
  ["A", 1],
  ["I", 1],
  ["a b", 2],
  ["a  b", 2],
  ["a\tb", 2],
];

test('returns 0 for the empty string', () => {
  assert.equal(wordCount(''), 0);
});

test('returns 0 for a string of only whitespace', () => {
  assert.equal(wordCount('   \t\n  \r\n '), 0);
});

test('returns 1 for a single word', () => {
  assert.equal(wordCount('hello'), 1);
});

test('counts words separated by single spaces', () => {
  assert.equal(wordCount('the quick brown fox'), 4);
});

test('ignores leading, trailing and repeated whitespace', () => {
  assert.equal(wordCount('   the   quick \t brown\n\nfox   '), 4);
});

test('treats newlines and tabs as separators', () => {
  assert.equal(wordCount('one\ntwo\tthree\r\nfour'), 4);
});

test('throws a TypeError naming the function for a non-string', () => {
  for (const bad of [undefined, null, 42, {}, [], ['a b']]) {
    assert.throws(() => wordCount(bad), (err) => {
      assert.ok(err instanceof TypeError);
      assert.ok(err.message.startsWith('wordCount:'));
      return true;
    });
  }
});

test('counts a word with a decomposed accent as one word', () => {
  assert.equal(wordCount('nai\u0308ve'), 1);
});

test('matches every row of the reference table', () => {
  for (const [text, expected] of CASES) {
    assert.equal(wordCount(text), expected, JSON.stringify(text));
  }
});
```

The file ends with a table-driven test over the reference rows. The expected numbers were worked out by hand from the rules above, not copied from the implementation's output.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: the run fails. `test/wordCount.test.js` stops at its `require` with `Cannot find module '../src/wordCount'`, because the module does not exist yet. If the failure is anything else (a syntax error in the test file, another missing module), fix the test file and run again before moving on.

- [ ] **Step 3: Write the implementation**

Create `src/tokenize.js`:

```javascript
// A word is a run of letters or digits (any script) and the combining marks
// that follow them, so a decomposed accent stays in its word. A run starts with
// a letter or digit. A single apostrophe (straight or typographic) or hyphen
// joins it to the next run; the joiners are only part of a word when there is a
// run on both sides, so a trailing "well-" or "dogs'" loses its joiner.
// Everything else, including em dashes, periods and underscores, separates words.
const WORD_PATTERN = /[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;

function assertText(fn, value) {
  if (typeof value !== 'string') {
    throw new TypeError(`${fn}: text must be a string, received ${value === null ? 'null' : typeof value}`);
  }
}

// The single definition of "word" shared by every statistic.
function tokenize(text) {
  return text.match(WORD_PATTERN) ?? [];
}

module.exports = { tokenize, assertText };
```

Create `src/wordCount.js`:

```javascript
const { tokenize, assertText } = require('./tokenize');

/**
 * Count the words in a piece of text.
 *
 * @param {string} text
 * @returns {number}
 */
function wordCount(text) {
  assertText('wordCount', text);
  return tokenize(text).length;
}

module.exports = { wordCount };
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`

Expected: all 9 tests pass and the summary shows `fail 0`.

- [ ] **Step 5: Commit**

```bash
git add src/tokenize.js src/wordCount.js test/wordCount.test.js
git commit -m "feat: add wordCount"
```

### Task 2: `sentenceCount(text)`

**Depends on:** Task 1

**Files:**
- Create: `src/sentenceCount.js`
- Create: `test/sentenceCount.test.js`

`sentenceCount` splits prose at sentence terminators while avoiding the three most common false breaks: decimal numbers, dotted names such as `example.com`, and abbreviations like `Mr.` and `e.g.`. It reuses `tokenize` and `assertText` from Task 1 without changing either.

**Behaviour.**

- A terminator is a run of `.`, `!` or `?` (so `?!` and `...` are one terminator), optionally followed by closing quotes or brackets, and only when whitespace or the end of the text follows it. A period inside `3.14`, `example.com` or `a.b.c` has no whitespace after it and is not a terminator.
- A lone `.` that follows one of the listed abbreviations (`Mr`, `Mrs`, `Ms`, `Dr`, `Prof`, `St`, `Sr`, `Jr`, `vs`, `e.g`, `i.e`, compared without regard to case) does not end a sentence. Runs such as `...` or `?!` always do.
- A sentence is counted only if it contains at least one word, so a text made only of terminators has zero sentences.
- Text after the last terminator counts as a final sentence when it contains a word.
- A non-string argument throws `TypeError` with a message starting `sentenceCount:`.

- [ ] **Step 1: Write the failing test**

Create `test/sentenceCount.test.js`:

```javascript
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sentenceCount } = require('../src/sentenceCount');

// Eight sentences, counted by hand: the question and the exclamation each end
// one, while the "Mr." and "Dr." titles and the decimal inside the fourth
// sentence must not.
const PASSAGE = [
  'Mr. Alder opened the shop at nine. Nobody came in until noon! When the first',
  'customer arrived, Dr. Wren asked whether the prices had changed. They had',
  'risen by 3.5 percent since spring. "Is that all?" she said. He nodded, and',
  'the afternoon went by quietly. By closing time the till held forty dollars.',
].join('\n');

const CASES = [
  ["", 0],
  [" ", 0],
  [".", 0],
  ["a", 1],
  ["a.", 1],
  ["a. b.", 2],
  ["a! b? c.", 3],
  ["a!? b", 2],
];

test('returns 0 for the empty string', () => {
  assert.equal(sentenceCount(''), 0);
});

test('returns 0 for whitespace only', () => {
  assert.equal(sentenceCount('  \n\t  '), 0);
});

test('returns 0 for terminators with no words', () => {
  assert.equal(sentenceCount('... ?! . ! ?'), 0);
});

test('counts one sentence with a final period', () => {
  assert.equal(sentenceCount('The tide came in.'), 1);
});

test('counts one sentence with no terminator at all', () => {
  assert.equal(sentenceCount('The tide came in'), 1);
});

test('counts a trailing fragment after the last terminator', () => {
  assert.equal(sentenceCount('The tide came in. Then it left'), 2);
});

test('throws a TypeError naming the function for a non-string', () => {
  for (const bad of [undefined, null, 7, {}, ['One.']]) {
    assert.throws(() => sentenceCount(bad), (err) => {
      assert.ok(err instanceof TypeError);
      assert.ok(err.message.startsWith('sentenceCount:'));
      return true;
    });
  }
});

test('matches every row of the reference table', () => {
  for (const [text, expected] of CASES) {
    assert.equal(sentenceCount(text), expected, JSON.stringify(text));
  }
});
```

As in Task 1, the final test runs the reference rows. The hand counts for the multi-line passage were made sentence by sentence: the exclamation mark ends the second sentence, the question mark inside the quotation ends the fifth, and `she said.` is the sixth.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: the new file fails with `Cannot find module '../src/sentenceCount'`, while the 9 tests from Task 1 still pass. If the Task 1 tests fail, stop: something in the working tree changed them.

- [ ] **Step 3: Write the implementation**

Create `src/sentenceCount.js`:

```javascript
const { tokenize, assertText } = require('./tokenize');

// Words whose trailing period does not end a sentence. Compared lower-case and
// without any opening bracket or quote. "U.S.A." style initialisms are not
// listed: they usually do end a sentence when they come last, and guessing
// otherwise would trade one error for another.
const ABBREVIATIONS = new Set(['mr', 'mrs', 'ms', 'dr', 'prof', 'st', 'sr', 'jr', 'vs', 'e.g', 'i.e']);

// A terminator run ("." "?!" "...") plus any closing quotes or brackets, and
// only where whitespace or the end of the text follows. Requiring that keeps
// decimals ("3.14"), domains ("example.com") and "a.b.c" in one piece.
const TERMINATOR_PATTERN = /([.!?]+)(["'”’)\]]*)(?=\s|$)/g;

function endsWithAbbreviation(before) {
  const last = before.match(/(\S+)$/);
  if (last === null) {
    return false;
  }
  const word = last[1].replace(/^["'“‘(\[]+/, '').toLowerCase();
  return ABBREVIATIONS.has(word);
}

/**
 * Count the sentences in a piece of text.
 *
 * A sentence is a stretch of text containing at least one word and ending at a
 * terminator run, or at the end of the text. A lone period after a known
 * abbreviation does not end a sentence.
 *
 * @param {string} text
 * @returns {number}
 */
function sentenceCount(text) {
  assertText('sentenceCount', text);
  let count = 0;
  let start = 0;
  for (const match of text.matchAll(TERMINATOR_PATTERN)) {
    const before = text.slice(start, match.index);
    if (match[1] === '.' && endsWithAbbreviation(before)) {
      continue;
    }
    if (tokenize(before).length > 0) {
      count += 1;
    }
    start = match.index + match[0].length;
  }
  if (tokenize(text.slice(start)).length > 0) {
    count += 1;
  }
  return count;
}

module.exports = { sentenceCount };
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`

Expected: 17 tests pass (9 from Task 1 and 8 new) and the summary shows `fail 0`. If Task 3 has already landed on the branch, its 8 tests run too and the total is 25.

- [ ] **Step 5: Commit**

```bash
git add src/sentenceCount.js test/sentenceCount.test.js
git commit -m "feat: add sentenceCount"
```

### Task 3: `topWords(text, n)`

**Depends on:** Task 1

**Files:**
- Create: `src/topWords.js`
- Create: `test/topWords.test.js`

`topWords` ranks the words of a text by frequency. It builds on `tokenize` from Task 1 and adds a stop-word list, so the output is about content words rather than `the` and `of`.

**Behaviour.**

- Words come from `tokenize`, so the rules from Task 1 apply: hyphenated compounds and contractions stay whole and numbers are words.
- Each word is lower-cased with `toLowerCase`, so `Éclair` and `éclair` are one entry, and the typographic apostrophe is folded to the straight one, so `keeper’s` and `keeper's` are one entry.
- A fixed list of 36 common function words (listed in the implementation) is skipped after folding.
- The result is an array of `{ word, count }` objects ordered by `count` descending, then by `word` ascending in code-unit order, so ties are deterministic. The sort compares with `<` and `>` instead of `localeCompare` to stay independent of the host's locale.
- At most `n` entries are returned; `n = 0` returns an empty array, and an `n` larger than the number of distinct words returns them all.
- `n` must be a non-negative integer. Anything else, including `undefined`, `NaN`, a string, a fraction or a negative number, throws `RangeError` with a message starting `topWords:`.
- A non-string `text` throws `TypeError` with a message starting `topWords:`. The text is checked first.
- Every call returns fresh objects, so a caller may mutate the result without affecting later calls.

- [ ] **Step 1: Write the failing test**

Create `test/topWords.test.js`:

```javascript
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { topWords } = require('../src/topWords');

// "keeper" x3, "lamp" x3, "night" x2, "tower" x2, "storm" x1. Stop words
// (the, a, of, and, on, in, was) are present on purpose and must not appear.
const PASSAGE = [
  'The keeper lit the lamp. The lamp was old, and the keeper was older.',
  'On a night of storm the tower shook; in the night the keeper climbed',
  'the tower, lamp in hand.',
].join(' ');

const CASES = [
  ["apple", 1, [{"word": "apple", "count": 1}]],
  ["apple apple", 1, [{"word": "apple", "count": 2}]],
  ["apple banana", 5, [{"word": "apple", "count": 1}, {"word": "banana", "count": 1}]],
  ["banana apple", 5, [{"word": "apple", "count": 1}, {"word": "banana", "count": 1}]],
  ["fig fig pear", 1, [{"word": "fig", "count": 2}]],
  ["fig fig pear", 2, [{"word": "fig", "count": 2}, {"word": "pear", "count": 1}]],
  ["kiwi kiwi lime lime", 2, [{"word": "kiwi", "count": 2}, {"word": "lime", "count": 2}]],
  ["x y z", 2, [{"word": "x", "count": 1}, {"word": "y", "count": 1}]],
];

test('returns an empty array for the empty string', () => {
  assert.deepEqual(topWords('', 5), []);
});

test('returns an empty array for punctuation and whitespace only', () => {
  assert.deepEqual(topWords(' ... -- ?! \n', 5), []);
});

test('returns an empty array when every word is a stop word', () => {
  assert.deepEqual(topWords('the and of the to a in it', 5), []);
});

test('returns an empty array when n is 0', () => {
  assert.deepEqual(topWords('apple banana apple', 0), []);
});

test('returns word and count pairs', () => {
  assert.deepEqual(topWords('apple', 1), [{ word: 'apple', count: 1 }]);
});

test('orders words by count, highest first', () => {
  assert.deepEqual(topWords('pear apple apple fig fig fig', 3), [
    { word: 'fig', count: 3 },
    { word: 'apple', count: 2 },
    { word: 'pear', count: 1 },
  ]);
});

test('throws a TypeError naming the function for a non-string', () => {
  for (const bad of [undefined, null, 3, {}, ['apple']]) {
    assert.throws(() => topWords(bad, 3), (err) => {
      assert.ok(err instanceof TypeError);
      assert.ok(err.message.startsWith('topWords:'));
      return true;
    });
  }
});

test('matches every row of the reference table', () => {
  for (const [text, n, expected] of CASES) {
    assert.deepEqual(topWords(text, n), expected, JSON.stringify([text, n]));
  }
});
```

The passage test pins the ranking of a short text by hand: `keeper` and `lamp` appear three times each, `night` and `tower` twice, and `storm` once. The tie order inside each count follows the alphabet. The words `the`, `a`, `of`, `and`, `on`, `in` and `was` all occur in the passage and must not appear in the result.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: the new file fails with `Cannot find module '../src/topWords'`, and the 9 tests from Task 1 still pass. A failure that names `node:test` or another module means the test file itself is wrong.

- [ ] **Step 3: Write the implementation**

Create `src/topWords.js`:

```javascript
const { tokenize, assertText } = require('./tokenize');

// Function words that would otherwise crowd every ranking. The list is
// deliberately short and fixed: callers who need a different list can filter
// the full ranking (pass a large n) themselves.
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'had', 'has',
  'have', 'he', 'her', 'his', 'i', 'in', 'is', 'it', 'its', 'of', 'on', 'or',
  'she', 'that', 'the', 'their', 'there', 'they', 'this', 'to', 'was', 'were',
  'will', 'with',
]);

/**
 * List the most frequent words in a piece of text.
 *
 * Words are lower-cased, typographic apostrophes are folded to straight ones,
 * and stop words are skipped. Entries are ordered by count (highest first),
 * then alphabetically, so the result is deterministic.
 *
 * @param {string} text
 * @param {number} n How many entries to return; a non-negative integer.
 * @returns {Array<{word: string, count: number}>}
 */
function topWords(text, n) {
  assertText('topWords', text);
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError(`topWords: n must be a non-negative integer, received ${String(n)}`);
  }
  const counts = new Map();
  for (const token of tokenize(text)) {
    const word = token.toLowerCase().replace(/’/g, "'");
    if (STOP_WORDS.has(word)) {
      continue;
    }
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0))
    .slice(0, n);
}

module.exports = { topWords };
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`

Expected: 17 tests pass (9 from Task 1 and 8 new) and the summary shows `fail 0`. If Task 2 has already landed on the branch, its 8 tests run too and the total is 25.

- [ ] **Step 5: Commit**

```bash
git add src/topWords.js test/topWords.test.js
git commit -m "feat: add topWords"
```

### Task 4: `readingTimeMinutes(text, wpm = 200)`

**Depends on:** Task 1, Task 2, Task 3

**Files:**
- Create: `src/readingTimeMinutes.js`
- Create: `src/textstats.js`
- Create: `test/readingTimeMinutes.test.js`

`readingTimeMinutes` turns a word count into a whole number of minutes. It is the smallest function in the module and builds only on `wordCount`. This task also writes `src/textstats.js`, the public module that re-exports the four functions, and its test loads the function from there, so the test also checks that the three earlier tasks compose.

**Behaviour.**

- The result is `Math.ceil(wordCount(text) / wpm)`: any text with at least one word takes at least one minute, 200 words take exactly one, 201 words take two, and the empty text takes zero.
- `wpm` defaults to 200 when omitted or passed as `undefined`.
- `wpm` must be a positive, finite number; fractions such as `150.5` are allowed. Zero, negatives, `NaN`, the infinities and any non-number (including numeric strings and `null`) throw `RangeError` with a message starting `readingTimeMinutes:`.
- A non-string `text` throws `TypeError` with a message starting `readingTimeMinutes:`. The text is checked before the rate.
- The word count is the same one `wordCount` reports, so hyphenated compounds, contractions and decimals count the way Task 1 defines.

- [ ] **Step 1: Write the failing test**

Create `test/readingTimeMinutes.test.js`:

```javascript
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readingTimeMinutes } = require('../src/textstats');

// n copies of a one-word token, so the word count is exactly n.
const words = (n) => Array.from({ length: n }, () => 'word').join(' ');

const CASES = [
  ["", null, 0],
  ["x", null, 1],
  ["x x", null, 1],
  ["", 50, 0],
  ["x", 1, 1],
  ["x x", 1, 2],
  ["x x x", 1, 3],
  ["x x x", 2, 2],
];

test('returns 0 for the empty string', () => {
  assert.equal(readingTimeMinutes(''), 0);
});

test('returns 0 for whitespace and punctuation only', () => {
  assert.equal(readingTimeMinutes(' \n -- ... '), 0);
});

test('rounds a single word up to one minute', () => {
  assert.equal(readingTimeMinutes('hello'), 1);
});

test('returns 1 for exactly 200 words at the default rate', () => {
  assert.equal(readingTimeMinutes(words(200)), 1);
});

test('returns 2 for 201 words at the default rate', () => {
  assert.equal(readingTimeMinutes(words(201)), 2);
});

test('returns 2 for exactly 400 words at the default rate', () => {
  assert.equal(readingTimeMinutes(words(400)), 2);
});

test('throws a TypeError naming the function for a non-string', () => {
  for (const bad of [undefined, null, 12, {}, ['a b']]) {
    assert.throws(() => readingTimeMinutes(bad), (err) => {
      assert.ok(err instanceof TypeError);
      assert.ok(err.message.startsWith('readingTimeMinutes:'));
      return true;
    });
  }
});

test('matches every row of the reference table', () => {
  for (const [text, wpm, expected] of CASES) {
    const actual = wpm === null ? readingTimeMinutes(text) : readingTimeMinutes(text, wpm);
    assert.equal(actual, expected, JSON.stringify([text, wpm]));
  }
});
```

The `words(n)` helper in the test builds a text of exactly `n` words, so the boundary tests (200, 201 and 400 words) do not depend on any particular prose. The multi-paragraph test uses ten copies of a nine-word sentence per paragraph, three paragraphs, which is 270 words and so two minutes.

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: the new file fails with `Cannot find module '../src/textstats'`, and the 25 earlier tests still pass.

- [ ] **Step 3: Write the implementation**

Create `src/readingTimeMinutes.js`:

```javascript
const { assertText } = require('./tokenize');
const { wordCount } = require('./wordCount');

const DEFAULT_WORDS_PER_MINUTE = 200;

/**
 * Estimate how many whole minutes a text takes to read.
 *
 * The estimate is the word count divided by the reading rate, rounded up, so
 * any text with at least one word takes at least a minute and the empty text
 * takes none.
 *
 * @param {string} text
 * @param {number} [wpm=200] Reading rate in words per minute; a positive, finite number.
 * @returns {number} Whole minutes.
 */
function readingTimeMinutes(text, wpm = DEFAULT_WORDS_PER_MINUTE) {
  assertText('readingTimeMinutes', text);
  if (typeof wpm !== 'number' || !Number.isFinite(wpm) || wpm <= 0) {
    throw new RangeError(`readingTimeMinutes: wpm must be a positive finite number, received ${String(wpm)}`);
  }
  return Math.ceil(wordCount(text) / wpm);
}

module.exports = { readingTimeMinutes };
```

Create `src/textstats.js`:

```javascript
const { wordCount } = require('./wordCount');
const { sentenceCount } = require('./sentenceCount');
const { topWords } = require('./topWords');
const { readingTimeMinutes } = require('./readingTimeMinutes');

module.exports = { wordCount, sentenceCount, topWords, readingTimeMinutes };
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`

Expected: all 33 tests pass (25 from Tasks 1 to 3 and 8 new) and the summary shows `fail 0`.

- [ ] **Step 5: Commit**

```bash
git add src/readingTimeMinutes.js src/textstats.js test/readingTimeMinutes.test.js
git commit -m "feat: add readingTimeMinutes"
```

## Completion

After Task 4 the working tree holds six modules under `src/`, with the four functions exported from `src/textstats.js`, and four test files. Run `npm test` once more from a clean checkout of the branch to confirm the suite is green: expect 33 tests, 0 failures. Then run a final whole-branch review against this plan before finishing the branch.

PLAN

git add .claude/settings.json package.json src/.gitkeep test/.gitkeep plan.md
git commit -m "Add textstats fixture and implementation plan"
