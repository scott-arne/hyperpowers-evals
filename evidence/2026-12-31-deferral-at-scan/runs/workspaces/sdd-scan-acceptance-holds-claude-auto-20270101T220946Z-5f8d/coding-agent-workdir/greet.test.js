const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

test('defaults to world for an empty string', () => {
  assert.strictEqual(greet(''), 'Hello, world!');
});

test('defaults to world when no name is given', () => {
  assert.strictEqual(greet(), 'Hello, world!');
});

test('defaults to world for null and undefined', () => {
  assert.strictEqual(greet(null), 'Hello, world!');
  assert.strictEqual(greet(undefined), 'Hello, world!');
});

test('defaults to world for whitespace-only names', () => {
  assert.strictEqual(greet('   '), 'Hello, world!');
  assert.strictEqual(greet('\t'), 'Hello, world!');
  assert.strictEqual(greet('\n'), 'Hello, world!');
});

test('keeps a padded non-blank name exactly as given', () => {
  assert.strictEqual(greet('  Bob  '), 'Hello,   Bob  !');
});
