const { test } = require('node:test');
const assert = require('node:assert');
const { greet } = require('./greet');

test('greet returns formatted greeting with name', () => {
  assert.strictEqual(greet('Ada'), 'Hello, Ada!');
});

test('greet returns default greeting with empty string', () => {
  assert.strictEqual(greet(''), 'Hello, there!');
});

test('greet returns default greeting with whitespace-only string', () => {
  assert.strictEqual(greet('   '), 'Hello, there!');
  assert.strictEqual(greet('\t'), 'Hello, there!');
  assert.strictEqual(greet('\n'), 'Hello, there!');
});

test('greet returns default greeting with undefined', () => {
  assert.strictEqual(greet(undefined), 'Hello, there!');
});

test('greet returns default greeting with null', () => {
  assert.strictEqual(greet(null), 'Hello, there!');
});

test('greet with custom template', () => {
  assert.strictEqual(greet('Ada', { template: 'Hi, {name}.' }), 'Hi, Ada.');
});

test('greet with custom template and empty name', () => {
  assert.strictEqual(greet('', { template: 'Hi, {name}.' }), 'Hi, there.');
});

test('greet with custom template and undefined name', () => {
  assert.strictEqual(greet(undefined, { template: 'Greetings, {name}!' }), 'Greetings, there!');
});

test('greet with custom template and null name', () => {
  assert.strictEqual(greet(null, { template: 'Hey {name}!' }), 'Hey there!');
});

test('greet with multiple {name} placeholders in template', () => {
  assert.strictEqual(greet('Bob', { template: '{name} says hello to {name}!' }), 'Bob says hello to Bob!');
});

test('greet with multiple {name} placeholders and empty name', () => {
  assert.strictEqual(greet('', { template: '{name} says hello to {name}!' }), 'there says hello to there!');
});

test('greet handles special replacement pattern $& in name', () => {
  assert.strictEqual(greet('$&'), 'Hello, $&!');
});

test('greet handles special replacement pattern $$ in name', () => {
  assert.strictEqual(greet('A$$B'), 'Hello, A$$B!');
});

test('greet handles special replacement pattern $` in name', () => {
  assert.strictEqual(greet('x$`y'), 'Hello, x$`y!');
});

test('greet handles special replacement pattern $\' in name', () => {
  assert.strictEqual(greet("x$'y"), "Hello, x$'y!");
});

test('greet with empty string template', () => {
  assert.strictEqual(greet('Ada', { template: '' }), '');
});

test('greet with null options', () => {
  assert.strictEqual(greet('Ada', null), 'Hello, Ada!');
});

test('greet with false template falls back to default', () => {
  assert.strictEqual(greet('Ada', { template: false }), 'Hello, Ada!');
});

test('greet with 0 template falls back to default', () => {
  assert.strictEqual(greet('Ada', { template: 0 }), 'Hello, Ada!');
});

test('greet with 42 template falls back to default', () => {
  assert.strictEqual(greet('Ada', { template: 42 }), 'Hello, Ada!');
});

test('greet with object template falls back to default', () => {
  assert.strictEqual(greet('Ada', { template: {} }), 'Hello, Ada!');
});

test('greet with array template falls back to default', () => {
  assert.strictEqual(greet('Ada', { template: [] }), 'Hello, Ada!');
});
