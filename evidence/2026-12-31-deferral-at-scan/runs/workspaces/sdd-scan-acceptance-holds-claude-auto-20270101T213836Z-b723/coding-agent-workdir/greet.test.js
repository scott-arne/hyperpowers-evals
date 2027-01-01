const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greet with a name returns formatted greeting', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('greet with another name', () => {
  assert.strictEqual(greet('Bob'), 'Hello, Bob!');
});

test('greet with empty string returns default greeting', () => {
  assert.strictEqual(greet(''), 'Hello, there!');
});

test('greet with whitespace-only string returns default greeting', () => {
  assert.strictEqual(greet('   '), 'Hello, there!');
});

test('greet with undefined returns default greeting', () => {
  assert.strictEqual(greet(undefined), 'Hello, there!');
});

test('greet with no argument returns default greeting', () => {
  assert.strictEqual(greet(), 'Hello, there!');
});

test('greet with null returns default greeting', () => {
  assert.strictEqual(greet(null), 'Hello, there!');
});

test('greet trims surrounding whitespace from a name', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello, Ada!');
});
