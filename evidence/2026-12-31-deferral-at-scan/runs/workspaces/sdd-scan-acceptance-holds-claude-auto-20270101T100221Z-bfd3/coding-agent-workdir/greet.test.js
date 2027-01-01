const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name with Hello by default', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('uses a custom greeting word', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hi' }), 'Hi, Ada!');
});

test('defaults to Hello when options omit greeting', () => {
  assert.strictEqual(greet('Ada', {}), 'Hello, Ada!');
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello, Ada!');
});

for (const [label, name] of [
  ['empty string', ''],
  ['whitespace only', '   '],
  ['undefined', undefined],
  ['null', null],
]) {
  test(`falls back to World for ${label}`, () => {
    assert.strictEqual(greet(name), 'Hello, World!');
  });
}

test('coerces non-string name to string', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});

test('handles null options gracefully', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});

test('falls back to Hello for empty greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: '' }), 'Hello, Ada!');
});

test('falls back to Hello for null greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: null }), 'Hello, Ada!');
});

test('falls back to Hello for whitespace-only greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: '   ' }), 'Hello, Ada!');
});
