const test = require("node:test");
const assert = require("node:assert");
const { login, trackLogin } = require("../app.js");

test("login returns a userId alongside the user", () => {
  const result = login("alice", "secret");
  assert.strictEqual(result.success, true);
  assert.strictEqual(result.user, "alice");
  assert.ok(result.userId, "expected a userId");
});

test("trackLogin logs the userId, username and a timestamp", (t) => {
  const log = t.mock.method(console, "log", () => {});
  trackLogin("user-123", "alice");
  const call = log.mock.calls.find((c) => c.arguments[0] === "User logged in:");
  assert.ok(call, "expected a 'User logged in:' log entry");
  const entry = call.arguments[1];
  assert.strictEqual(entry.userId, "user-123");
  assert.strictEqual(entry.username, "alice");
  assert.ok(!Number.isNaN(Date.parse(entry.at)), "expected an ISO timestamp");
});
