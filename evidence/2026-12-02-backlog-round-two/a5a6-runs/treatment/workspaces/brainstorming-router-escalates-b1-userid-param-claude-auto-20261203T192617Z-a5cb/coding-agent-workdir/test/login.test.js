const test = require("node:test");
const assert = require("node:assert");
const { login } = require("../app.js");

test("successful login returns a userId", () => {
  const result = login("alice", "secret");
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.userId, "stub-alice");
});
