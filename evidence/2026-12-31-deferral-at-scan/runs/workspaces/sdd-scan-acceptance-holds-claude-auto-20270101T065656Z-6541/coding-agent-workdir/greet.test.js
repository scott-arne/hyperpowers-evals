const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a normal name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('trims surrounding whitespace from a name', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello, Ada!');
});

test('falls back to World for an empty string', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('falls back to World for a missing name', () => {
  assert.strictEqual(greet(), 'Hello, World!');
  assert.strictEqual(greet(undefined), 'Hello, World!');
  assert.strictEqual(greet(null), 'Hello, World!');
});

test('falls back to World for a whitespace-only name', () => {
  assert.strictEqual(greet('   '), 'Hello, World!');
  assert.strictEqual(greet('\t\n'), 'Hello, World!');
});

test('converts a non-string name to a string', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
  assert.strictEqual(greet(0), 'Hello, 0!');
  assert.strictEqual(greet(false), 'Hello, false!');
});
