const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets by name with the default greeting', () => {
  assert.strictEqual(greet('Ann'), 'Hello, Ann!');
});

test('uses a custom greeting', () => {
  assert.strictEqual(greet('Ann', { greeting: 'Hi' }), 'Hi, Ann!');
});

test('falls back to world for empty input', () => {
  for (const name of ['', '   ', '\t\n', undefined, null]) {
    assert.strictEqual(greet(name), 'Hello, world!');
  }
  assert.strictEqual(greet(), 'Hello, world!');
});

test('applies a custom greeting to the fallback name', () => {
  assert.strictEqual(greet('', { greeting: 'Hi' }), 'Hi, world!');
});

test('treats null options like omitted options', () => {
  assert.strictEqual(greet('Ann', null), 'Hello, Ann!');
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet(' Ann '), 'Hello, Ann!');
});
