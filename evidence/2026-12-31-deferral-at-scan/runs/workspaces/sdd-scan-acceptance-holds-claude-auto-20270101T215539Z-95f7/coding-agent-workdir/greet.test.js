const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('falls back to World for an empty name', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('falls back to World for a whitespace-only name', () => {
  assert.strictEqual(greet('   '), 'Hello, World!');
});

test('falls back to World for null', () => {
  assert.strictEqual(greet(null), 'Hello, World!');
});

test('falls back to World when no name is passed', () => {
  assert.strictEqual(greet(), 'Hello, World!');
});

test('trims whitespace from the name', () => {
  assert.strictEqual(greet(' Ada '), 'Hello, Ada!');
});
