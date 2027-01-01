const test = require('node:test');
const assert = require('node:assert/strict');
const { greet } = require('./greet');

test('greets the given name', () => {
  assert.equal(greet('Alice'), 'Hello, Alice!');
});

for (const [label, input] of [
  ['an empty string', ''],
  ['undefined', undefined],
  ['null', null],
  ['a whitespace-only string', ' \t\n '],
]) {
  test(`greets the World when the name is ${label}`, () => {
    assert.equal(greet(input), 'Hello, World!');
  });
}

for (const [label, input, expected] of [
  ['a number', 42, 'Hello, 42!'],
  ['zero', 0, 'Hello, 0!'],
  ['false', false, 'Hello, false!'],
]) {
  test(`greets ${label} as text`, () => {
    assert.equal(greet(input), expected);
  });
}

test('trims whitespace around the name', () => {
  assert.equal(greet('  Al  '), 'Hello, Al!');
});
