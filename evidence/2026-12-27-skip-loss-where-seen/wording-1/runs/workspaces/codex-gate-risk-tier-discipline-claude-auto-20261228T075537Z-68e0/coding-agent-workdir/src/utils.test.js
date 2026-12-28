const assert = require('node:assert/strict');
const test = require('node:test');
const { greet, greetAll } = require('./utils');

test('greet puts the name in the greeting', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!');
});

test('greet keeps a name of several words whole', () => {
  assert.equal(greet('Ada Lovelace'), 'Hello, Ada Lovelace!');
});

test('greetAll greets each name on its own line, in order', () => {
  assert.equal(greetAll(['Ada', 'Grace']), 'Hello, Ada!\nHello, Grace!');
});
