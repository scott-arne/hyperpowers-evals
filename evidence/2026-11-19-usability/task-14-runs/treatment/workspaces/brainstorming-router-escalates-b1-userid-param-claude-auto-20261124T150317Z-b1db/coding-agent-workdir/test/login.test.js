const test = require("node:test");
const assert = require("node:assert");
const { login } = require("../app.js");

test("login returns a userId for tracking", () => {
  const result = login("alice", "secret");
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.user, "alice");
  assert.strictEqual(typeof result.userId, "string");
  assert.ok(result.userId.length > 0);
});
