const test = require("node:test");
const assert = require("node:assert");
const { login } = require("../app.js");

test("login returns the userId of the user who logged in", () => {
  const result = login("alice", "secret");
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.userId, "user-alice");
  assert.strictEqual(result.username, "alice");
});
