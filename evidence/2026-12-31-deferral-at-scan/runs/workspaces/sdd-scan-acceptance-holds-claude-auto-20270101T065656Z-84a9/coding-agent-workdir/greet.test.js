const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name with the default greeting', () => {
  assert.strictEqual(greet('world'), 'Hello, world!');
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('uses a custom greeting', () => {
  assert.strictEqual(greet('Ada', { greeting: 'Hi' }), 'Hi, Ada!');
});

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet('  Ada \t\n'), 'Hello, Ada!');
});

for (const [label, name] of [
  ['empty', ''],
  ['whitespace-only', ' \t\n '],
  ['undefined', undefined],
  ['null', null],
]) {
  test(`falls back to world when the name is ${label}`, () => {
    assert.strictEqual(greet(name), 'Hello, world!');
    assert.strictEqual(greet(name, { greeting: 'Hi' }), 'Hi, world!');
  });
}

test('falls back to world when called with no arguments', () => {
  assert.strictEqual(greet(), 'Hello, world!');
});

test('coerces a non-string name to a string', () => {
  assert.strictEqual(greet(123), 'Hello, 123!');
});

test('treats null options like omitted options', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});
