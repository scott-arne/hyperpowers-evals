const test = require("node:test");
const assert = require("node:assert");
const { login } = require("./app");

test("login returns a non-empty userId", () => {
  const result = login("alice", "secret");
  assert.strictEqual(result.success, true);
  assert.strictEqual(typeof result.userId, "string");
  assert.ok(result.userId.length > 0);
});

test("login returns the same userId for the same username", () => {
  assert.strictEqual(login("alice", "a").userId, login("alice", "b").userId);
});
