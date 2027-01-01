const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

test('falls back to world for empty input', () => {
  for (const input of ['', '   ', '\t\n', null, undefined]) {
    assert.strictEqual(greet(input), 'Hello, world!');
  }
  assert.strictEqual(greet(), 'Hello, world!');
});

test('trims whitespace from name', () => {
  assert.strictEqual(greet('  Al  '), 'Hello, Al!');
});
