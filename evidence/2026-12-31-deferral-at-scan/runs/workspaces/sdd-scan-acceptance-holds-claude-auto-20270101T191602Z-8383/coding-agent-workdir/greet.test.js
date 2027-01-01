const { test } = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

for (const [label, input] of [
  ['empty', ''],
  ['whitespace-only', ' \t\n '],
  ['undefined', undefined],
  ['null', null],
]) {
  test(`greets the World when the name is ${label}`, () => {
    assert.strictEqual(greet(input), 'Hello, World!');
  });
}

test('trims surrounding whitespace from the name', () => {
  assert.strictEqual(greet('  Ada  '), 'Hello, Ada!');
});

for (const [label, input] of [
  ['a number', 42],
  ['an object', {}],
]) {
  test(`greets the World when the name is ${label}`, () => {
    assert.strictEqual(greet(input), 'Hello, World!');
  });
}
