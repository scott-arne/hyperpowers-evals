const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('trims whitespace around the name', () => {
  assert.strictEqual(greet('  Ada Lovelace \n'), 'Hello, Ada Lovelace!');
});

test('greets the world when the name is missing', () => {
  assert.strictEqual(greet(), 'Hello, world!');
});

test('greets the world when the name is empty', () => {
  assert.strictEqual(greet(''), 'Hello, world!');
});

test('greets the world when the name is only whitespace', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, world!');
});

test('throws TypeError when name is not a string', () => {
  assert.throws(() => greet(123), { name: 'TypeError', message: 'greet: name must be a string' });
});
