const test = require("node:test");
const assert = require("node:assert");

// app.js wires up the form at load time; give it a minimal DOM stub.
global.document = {
  getElementById: () => ({ addEventListener() {}, value: "" }),
};

const { login } = require("../app.js");

test("login returns a userId derived from the username", () => {
  const result = login("alice", "secret");
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.user, "alice");
  assert.strictEqual(result.userId, "user-alice");
});
