const { test } = require('node:test');
const assert = require('node:assert/strict');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.equal(greet('Alice'), 'Hello, Alice!');
});

test('trims whitespace around a name', () => {
  assert.equal(greet('  Alice '), 'Hello, Alice!');
});

test('falls back to World for empty input', () => {
  assert.equal(greet(''), 'Hello, World!');
});

test('falls back to World for a whitespace-only name', () => {
  assert.equal(greet('   '), 'Hello, World!');
});

test('falls back to World for missing input', () => {
  assert.equal(greet(), 'Hello, World!');
  assert.equal(greet(undefined), 'Hello, World!');
  assert.equal(greet(null), 'Hello, World!');
});

test('falls back to World for input that cannot be converted to a string', () => {
  assert.equal(greet(Object.create(null)), 'Hello, World!');
});

test('converts a non-string name to a string', () => {
  assert.equal(greet(42), 'Hello, 42!');
});
