const test = require("node:test");
const assert = require("node:assert");
const { login } = require("../app.js");

test("successful login returns a userId", () => {
  const result = login("alice", "secret");
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.user, "alice");
  assert.strictEqual(typeof result.userId, "string");
  assert.ok(result.userId.length > 0);
});

test("userId is stable for the same user", () => {
  assert.strictEqual(login("bob", "x").userId, login("bob", "y").userId);
});
