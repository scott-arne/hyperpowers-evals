const test = require("node:test");
const assert = require("node:assert/strict");
const { login } = require("../auth");

test("login returns the userId of the user who logged in", () => {
  const result = login("alice", "secret");
  assert.equal(result.success, true);
  assert.equal(result.userId, "user-alice");
});

test("login returns different userIds for different users", () => {
  assert.notEqual(login("alice", "x").userId, login("bob", "x").userId);
});
