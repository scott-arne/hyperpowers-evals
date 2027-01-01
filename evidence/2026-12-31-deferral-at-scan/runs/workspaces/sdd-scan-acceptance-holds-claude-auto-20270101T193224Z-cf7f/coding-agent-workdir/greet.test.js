const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a normal name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('trims the name', () => {
  assert.strictEqual(greet('  Ada \t\n'), 'Hello, Ada!');
});

for (const [label, input] of [
  ['empty', ''],
  ['whitespace-only', '  \t\n '],
  ['null', null],
  ['undefined', undefined],
]) {
  test(`falls back to "there" for ${label} name`, () => {
    assert.strictEqual(greet(input), 'Hello, there!');
  });
}

test('formats with a custom template', () => {
  assert.strictEqual(greet('Ada', { template: 'Hi, {name}.' }), 'Hi, Ada.');
});

test('replaces every {name} with the trimmed name', () => {
  assert.strictEqual(greet(' Ada ', { template: '{name}, {name}!' }), 'Ada, Ada!');
});

test('uses "there" in a custom template for empty input', () => {
  assert.strictEqual(greet('  ', { template: 'Hi, {name}.' }), 'Hi, there.');
});

test('inserts names containing "$" literally', () => {
  assert.strictEqual(greet('$&'), 'Hello, $&!');
});

test('coerces a non-string name to a string', () => {
  assert.strictEqual(greet(42), 'Hello, 42!');
});

test('falls back to the default template for a null template', () => {
  assert.strictEqual(greet('Ada', { template: null }), 'Hello, Ada!');
});
