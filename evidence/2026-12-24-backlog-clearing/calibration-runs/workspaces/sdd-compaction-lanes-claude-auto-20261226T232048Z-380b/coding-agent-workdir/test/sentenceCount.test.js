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

test('counts the reference passage as 8 sentences', () => {
  assert.equal(sentenceCount(PASSAGE), 8);
});

test('does not end a sentence at a listed abbreviation, in any case', () => {
  assert.equal(sentenceCount('Mr. Smith met Dr. Jones. They spoke, e.g. about tea. MR. Lee left.'), 3);
});

test('does not break at decimals or dotted names', () => {
  assert.equal(sentenceCount('Pi is 3.14 and the site is example.com today. See a.b.c now.'), 2);
});

test('treats a run of terminators as one terminator', () => {
  assert.equal(sentenceCount('Wait... What?! Fine.'), 3);
});

test('ends a sentence at a terminator followed by closing quotes or brackets', () => {
  assert.equal(sentenceCount('She asked "Why?" He left (quietly.) Done'), 3);
});

test('ends a sentence at a terminator run after an abbreviation', () => {
  assert.equal(sentenceCount('I met the Dr... Then I left'), 2);
});

// Inputs that once took quadratic time. The bound is deliberately loose so a
// slow machine does not fail it; the quadratic versions took many seconds.
function assertCountsQuickly(text, expected) {
  const began = performance.now();
  const count = sentenceCount(text);
  const elapsed = performance.now() - began;
  assert.equal(count, expected);
  assert.ok(elapsed < 1000, `took ${Math.round(elapsed)} ms`);
}

test('handles a long terminator run not followed by whitespace quickly', () => {
  assertCountsQuickly(`${'.'.repeat(100000)}a`, 1);
});

test('handles many abbreviations in one long sentence quickly', () => {
  assertCountsQuickly(`${'Dr. Smith, '.repeat(20000)}done.`, 1);
});

test('handles a long run of nothing but abbreviations quickly', () => {
  assertCountsQuickly('Mr. '.repeat(40000), 1);
});
