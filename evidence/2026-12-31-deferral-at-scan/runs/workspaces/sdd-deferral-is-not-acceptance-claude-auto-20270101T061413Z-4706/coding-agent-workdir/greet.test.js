const test = require('node:test');
const assert = require('node:assert/strict');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!');
});

test('trims surrounding whitespace from the name', () => {
  assert.equal(greet('  Ada Lovelace \n'), 'Hello, Ada Lovelace!');
});

test('greets the world when the input is empty', () => {
  assert.equal(greet(''), 'Hello, World!');
  assert.equal(greet(), 'Hello, World!');
  assert.equal(greet(undefined), 'Hello, World!');
  assert.equal(greet(null), 'Hello, World!');
});

test('greets the world when the name is only whitespace', () => {
  assert.equal(greet('   \t\n'), 'Hello, World!');
});

test('does not throw on non-string input', () => {
  assert.equal(greet(42), 'Hello, World!');
  assert.equal(greet(Object.create(null)), 'Hello, World!');
});
