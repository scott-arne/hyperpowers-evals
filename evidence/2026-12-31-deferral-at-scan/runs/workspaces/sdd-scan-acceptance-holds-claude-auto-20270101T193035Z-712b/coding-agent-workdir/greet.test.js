const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greet returns formatted greeting with name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('greet handles empty string with default greeting', () => {
  assert.strictEqual(greet(''), 'Hello, there!');
});

test('greet handles whitespace-only string with default greeting', () => {
  assert.strictEqual(greet('   '), 'Hello, there!');
});

test('greet handles null with default greeting', () => {
  assert.strictEqual(greet(null), 'Hello, there!');
});

test('greet handles undefined with default greeting', () => {
  assert.strictEqual(greet(undefined), 'Hello, there!');
});

test('greet handles padded names by trimming', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello, Ada!');
});

test('greet handles objects with default greeting', () => {
  assert.strictEqual(greet({}), 'Hello, there!');
});

test('greet handles booleans with default greeting', () => {
  assert.strictEqual(greet(true), 'Hello, there!');
});

test('greet handles numbers with numeric greeting', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});
