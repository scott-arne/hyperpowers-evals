const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

test('greets the World for an empty string', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('greets the World when called with no argument', () => {
  assert.strictEqual(greet(), 'Hello, World!');
});

test('greets the World for whitespace-only input', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, World!');
});

test('greets the World for null', () => {
  assert.strictEqual(greet(null), 'Hello, World!');
});

test('greets the World for a non-string value', () => {
  assert.strictEqual(greet(42), 'Hello, World!');
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet('  Bob  '), 'Hello, Bob!');
});
