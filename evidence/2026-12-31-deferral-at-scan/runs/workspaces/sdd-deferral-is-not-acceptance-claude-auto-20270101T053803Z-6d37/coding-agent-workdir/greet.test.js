const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

for (const [label, input] of [
  ['an empty string', ''],
  ['a whitespace-only string', '  \t\n '],
  ['undefined', undefined],
  ['null', null],
]) {
  test(`greets "there" for ${label}`, () => {
    assert.strictEqual(greet(input), 'Hello, there!');
  });
}

test('trims surrounding whitespace from a name', () => {
  assert.strictEqual(greet(' Ada '), 'Hello, Ada!');
});
