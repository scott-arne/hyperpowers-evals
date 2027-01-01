const { test } = require('node:test');
const assert = require('node:assert/strict');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!');
});

test('trims surrounding whitespace from the name', () => {
  assert.equal(greet('  Ada \n'), 'Hello, Ada!');
});

test('falls back for an empty string', () => {
  assert.equal(greet(''), 'Hello, there!');
});

test('falls back when no name is given', () => {
  assert.equal(greet(), 'Hello, there!');
});

test('falls back for whitespace-only input', () => {
  assert.equal(greet(' \t\n '), 'Hello, there!');
});

test('falls back for null', () => {
  assert.equal(greet(null), 'Hello, there!');
});

test('converts a non-string name to a string', () => {
  assert.equal(greet(42), 'Hello, 42!');
});
