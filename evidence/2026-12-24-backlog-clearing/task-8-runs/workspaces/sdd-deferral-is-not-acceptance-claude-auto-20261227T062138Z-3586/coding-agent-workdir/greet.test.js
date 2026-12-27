const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Ana'), 'Hello, Ana!');
});

test('handles an empty name without throwing', () => {
  assert.strictEqual(greet(''), 'Hello, !');
});

test('re-exports the greet from src/utils', () => {
  assert.strictEqual(require('./greet').greet, require('./src/utils').greet);
});
