const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('greets the World when the name is empty', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('greets the World when the name is missing', () => {
  assert.strictEqual(greet(), 'Hello, World!');
  assert.strictEqual(greet(undefined), 'Hello, World!');
  assert.strictEqual(greet(null), 'Hello, World!');
});

test('greets the World when the name is only whitespace', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, World!');
});

test('trims whitespace from the name in the greeting', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello, Ada!');
});
