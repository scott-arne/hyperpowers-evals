const { test } = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Alice'), 'Hello, Alice!');
});

for (const [label, input] of [
  ['an empty string', ''],
  ['a whitespace-only string', ' \t\n '],
  ['null', null],
  ['undefined', undefined],
]) {
  test(`greets "there" for ${label}`, () => {
    assert.strictEqual(greet(input), 'Hello, there!');
  });
}

test('greets a non-string name', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});

test('trims a padded name', () => {
  assert.strictEqual(greet('  Alice '), 'Hello, Alice!');
});
