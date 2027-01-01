const { test } = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

test('keeps a non-empty name as given', () => {
  assert.strictEqual(greet(' Bob '), 'Hello,  Bob !');
});

test('greets the world for an empty string', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('greets the world when no argument is given', () => {
  assert.strictEqual(greet(), 'Hello, World!');
});

test('greets the world for a whitespace-only name', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, World!');
});

test('coerces a number to a string', () => {
  assert.strictEqual(greet(123), 'Hello, 123!');
});
