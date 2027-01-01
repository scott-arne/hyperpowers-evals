const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greets a name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('greets a padded name', () => {
  assert.strictEqual(greet('  Ada '), 'Hello, Ada!');
});

for (const [label, name] of [
  ['empty', ''],
  ['whitespace-only', ' \t\n '],
  ['null', null],
  ['undefined', undefined],
]) {
  test(`greets the world when the name is ${label}`, () => {
    assert.strictEqual(greet(name), 'Hello, world!');
  });
}
