const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

test('trims whitespace around the name', () => {
  assert.strictEqual(greet('  Alice \t\n'), 'Hello, Alice!');
});

test('falls back to world for an empty name', () => {
  assert.strictEqual(greet(''), 'Hello, world!');
});

test('falls back to world for a whitespace-only name', () => {
  assert.strictEqual(greet('   '), 'Hello, world!');
});

test('falls back to world for null', () => {
  assert.strictEqual(greet(null), 'Hello, world!');
});

test('falls back to world for undefined', () => {
  assert.strictEqual(greet(undefined), 'Hello, world!');
});

test('falls back to world when called with no argument', () => {
  assert.strictEqual(greet(), 'Hello, world!');
});

test('coerces a non-string name to a string', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});
