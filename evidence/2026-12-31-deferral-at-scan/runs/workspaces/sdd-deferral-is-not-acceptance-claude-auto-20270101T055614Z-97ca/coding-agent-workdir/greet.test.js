const test = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');
const utils = require('./src/utils');

test('greets a name', () => {
  assert.strictEqual(greet('world'), 'Hello, world!');
});

test('delegates to the greet function in src/utils.js', (t) => {
  const stub = t.mock.method(utils, 'greet', () => 'sentinel');
  assert.strictEqual(greet(null), 'sentinel');
  assert.deepStrictEqual(stub.mock.calls.map((call) => call.arguments), [['']]);
});

test('does not throw on an empty name', () => {
  assert.strictEqual(greet(''), 'Hello, !');
});

test('does not throw on a missing name', () => {
  assert.strictEqual(greet(), 'Hello, !');
});

test('does not throw on a null name', () => {
  assert.strictEqual(greet(null), 'Hello, !');
});
