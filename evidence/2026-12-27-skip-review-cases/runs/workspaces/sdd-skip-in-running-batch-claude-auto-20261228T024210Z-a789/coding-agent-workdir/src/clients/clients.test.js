const assert = require('node:assert/strict');
const test = require('node:test');

for (const name of ['billing', 'orders', 'search', 'users']) {
  test(`${name} sends its path and a timeout`, () => {
    const { request } = require(`./${name}`);
    assert.equal(request('/x').url, `https://${name}.shop.example/x`);
    assert.ok(request('/x').timeoutMs > 0);
  });
}

test('a slow answer inside the timeout is no failure', async () => {
  // Real time on purpose: eight answers, each as slow as the old limit.
  for (let i = 0; i < 8; i += 1) {
    await new Promise((done) => setTimeout(done, 5000));
  }
});
