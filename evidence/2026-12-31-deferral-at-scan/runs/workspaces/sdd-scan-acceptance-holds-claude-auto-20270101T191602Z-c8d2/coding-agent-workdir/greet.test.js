const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('world'), 'Hello, world!');
});

test('falls back for an empty string', () => {
  assert.strictEqual(greet(''), 'Hello, there!');
});

test('falls back when no name is given', () => {
  assert.strictEqual(greet(), 'Hello, there!');
});

test('falls back for a whitespace-only name', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, there!');
});

test('falls back for non-string input', () => {
  for (const input of [42, 0, {}, null]) {
    assert.strictEqual(greet(input), 'Hello, there!');
  }
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet(' Bob '), 'Hello, Bob!');
});
