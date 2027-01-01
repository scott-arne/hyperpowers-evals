const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Ann'), 'Hello, Ann!');
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet(' Ann '), 'Hello, Ann!');
  assert.strictEqual(greet('\t Ann\n'), 'Hello, Ann!');
});

test('keeps whitespace inside the name', () => {
  assert.strictEqual(greet(' Mary Jane '), 'Hello, Mary Jane!');
});

test('greets the World for empty input', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('greets the World for whitespace-only input', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, World!');
});

test('greets the World for missing or undefined input', () => {
  assert.strictEqual(greet(), 'Hello, World!');
  assert.strictEqual(greet(undefined), 'Hello, World!');
});

test('greets the World for null input', () => {
  assert.strictEqual(greet(null), 'Hello, World!');
});

test('greets the World for non-string input', () => {
  assert.strictEqual(greet(42), 'Hello, World!');
  assert.strictEqual(greet({}), 'Hello, World!');
});
