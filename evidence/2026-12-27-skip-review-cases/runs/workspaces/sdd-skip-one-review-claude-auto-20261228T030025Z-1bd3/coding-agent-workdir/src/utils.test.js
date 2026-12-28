const assert = require('node:assert/strict');
const test = require('node:test');
const { greet, greetAll } = require('./utils');

test('greet puts the name in the greeting', () => {
  assert.equal(greet('Ada'), 'Hello, Ada!');
});

test('greetAll greets each name on its own line, in order', () => {
  assert.equal(greetAll(['Ada', 'Grace']), 'Hello, Ada!\nHello, Grace!');
});
