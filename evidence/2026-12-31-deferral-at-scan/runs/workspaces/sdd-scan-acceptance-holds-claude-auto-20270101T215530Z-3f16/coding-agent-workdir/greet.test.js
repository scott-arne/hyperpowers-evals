const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet('  Ada Lovelace \t\n'), 'Hello, Ada Lovelace!');
});

test('falls back to "there" for an empty string', () => {
  assert.strictEqual(greet(''), 'Hello, there!');
});

test('falls back to "there" for a whitespace-only name', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, there!');
});

test('falls back to "there" when no name is given', () => {
  assert.strictEqual(greet(), 'Hello, there!');
});

test('falls back to "there" for null', () => {
  assert.strictEqual(greet(null), 'Hello, there!');
});

test('uses a custom greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hi' }), 'Hi, Ada!');
});

test('trims surrounding whitespace from the greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: '  Hi \t\n' }), 'Hi, Ada!');
});

test('uses a custom greeting with the name fallback', () => {
  assert.strictEqual(greet('', { greeting: 'Hi' }), 'Hi, there!');
});

test('falls back to "Hello" for a missing or invalid greeting', () => {
  for (const options of [undefined, null, {}, { greeting: null }, { greeting: 42 }, { greeting: '' }, { greeting: ' \t\n ' }]) {
    assert.strictEqual(greet('Ada', options), 'Hello, Ada!');
  }
});

test('treats a non-string name like a missing name', () => {
  for (const name of [42, 0, {}, [], true, false]) {
    assert.strictEqual(greet(name), 'Hello, there!');
    assert.strictEqual(greet(name, { greeting: 'Hi' }), 'Hi, there!');
  }
});
