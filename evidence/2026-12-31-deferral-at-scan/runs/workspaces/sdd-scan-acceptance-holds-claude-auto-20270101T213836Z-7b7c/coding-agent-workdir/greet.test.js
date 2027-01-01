const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet('  Alice \n'), 'Hello, Alice!');
});

test('preserves whitespace inside the name', () => {
  assert.strictEqual(greet('Ada Lovelace'), 'Hello, Ada Lovelace!');
});

test('greets the world when the name is empty', () => {
  assert.strictEqual(greet(''), 'Hello, World!');
});

test('greets the world when no name is given', () => {
  assert.strictEqual(greet(), 'Hello, World!');
});

test('greets the world when the name is null', () => {
  assert.strictEqual(greet(null), 'Hello, World!');
});

test('greets the world when the name is only whitespace', () => {
  assert.strictEqual(greet(' \t\n '), 'Hello, World!');
});

test('uses a custom greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hi' }), 'Hi, Ada!');
});

test('uses custom punctuation', () => {
  assert.strictEqual(greet('Ada', { punctuation: '.' }), 'Hello, Ada.');
});

test('uses a custom greeting and punctuation together', () => {
  assert.strictEqual(
    greet('Ada', { greeting: 'Good morning', punctuation: '?' }),
    'Good morning, Ada?',
  );
});

test('keeps the World fallback with custom options', () => {
  assert.strictEqual(greet('', { greeting: 'Hi' }), 'Hi, World!');
});

test('uses the defaults when options are empty or undefined', () => {
  assert.strictEqual(greet('Ada', {}), 'Hello, Ada!');
  assert.strictEqual(greet('Ada', undefined), 'Hello, Ada!');
});
