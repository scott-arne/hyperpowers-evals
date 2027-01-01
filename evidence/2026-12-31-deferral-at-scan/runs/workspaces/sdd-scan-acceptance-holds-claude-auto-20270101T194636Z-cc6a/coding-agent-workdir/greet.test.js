const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Ann'), 'Hello, Ann!');
});

test('trims the name', () => {
  assert.strictEqual(greet('  Ann \t\n'), 'Hello, Ann!');
});

test('falls back to World for an empty, blank, or missing name', () => {
  for (const name of ['', '   ', '\t\n', undefined, null]) {
    assert.strictEqual(greet(name), 'Hello, World!', `input: ${JSON.stringify(name)}`);
  }
  assert.strictEqual(greet(), 'Hello, World!');
});

test('converts a non-string name to a string', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});
