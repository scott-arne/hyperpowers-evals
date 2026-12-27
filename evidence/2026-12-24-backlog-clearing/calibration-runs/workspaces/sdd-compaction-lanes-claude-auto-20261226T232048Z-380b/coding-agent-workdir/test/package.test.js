const { test } = require('node:test');
const assert = require('node:assert/strict');

test('the package root exposes the four statistics', () => {
  const textstats = require('..');
  for (const name of ['wordCount', 'sentenceCount', 'topWords', 'readingTimeMinutes']) {
    assert.equal(typeof textstats[name], 'function', name);
  }
});
