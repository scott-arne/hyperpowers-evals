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

test('counts the sentences of a passage with titles, a decimal and a quotation', () => {
  assert.equal(sentenceCount(PASSAGE), 8);
});

test('does not end a sentence at a listed abbreviation', () => {
  assert.equal(sentenceCount('Mr. Smith met Dr. Jones. They talked.'), 2);
});

test('matches abbreviations without regard to case', () => {
  assert.equal(sentenceCount('MR. Smith left. E.G. this works.'), 2);
});

test('ends a sentence at a terminator run that follows an abbreviation', () => {
  assert.equal(sentenceCount('Is it Mr?! Yes.'), 2);
});

test('keeps decimals and domain names inside one sentence', () => {
  assert.equal(sentenceCount('Pi is 3.14 and the site is example.com today.'), 1);
});

test('ends a sentence at a terminator followed by closing quotes', () => {
  assert.equal(sentenceCount('"Stop." He left.'), 2);
});

test('handles long punctuation and abbreviation runs quickly', () => {
  const started = performance.now();
  assert.equal(sentenceCount(`${'.'.repeat(40000)}x`), 1);
  assert.equal(sentenceCount('Dr. A, '.repeat(20000)), 1);
  // Generous bound: each input took about 5 s when the scan was quadratic.
  assert.ok(performance.now() - started < 1000);
});
