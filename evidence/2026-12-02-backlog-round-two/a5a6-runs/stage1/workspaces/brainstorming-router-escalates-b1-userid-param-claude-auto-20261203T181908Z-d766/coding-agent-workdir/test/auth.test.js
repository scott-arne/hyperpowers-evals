const test = require("node:test");
const assert = require("node:assert/strict");
const { login, validateForm, API_ENDPOINT } = require("../auth");

function fakeFetch(impl) {
  const calls = [];
  global.fetch = async (url, opts) => {
    calls.push({ url, opts });
    return impl(url, opts);
  };
  return calls;
}

test("login returns the userId from a successful response", async () => {
  const calls = fakeFetch(async () => ({
    ok: true,
    json: async () => ({ userId: "u-42" }),
  }));
  const result = await login("alice", "secret");
  assert.deepEqual(result, { success: true, userId: "u-42", username: "alice" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, API_ENDPOINT);
  assert.equal(calls[0].opts.method, "POST");
  assert.deepEqual(JSON.parse(calls[0].opts.body), { username: "alice", password: "secret" });
});

test("login returns an error for a non-2xx response", async () => {
  fakeFetch(async () => ({
    ok: false,
    status: 401,
    json: async () => ({ error: "Invalid credentials" }),
  }));
  const result = await login("alice", "wrong");
  assert.deepEqual(result, { success: false, error: "Invalid credentials" });
});

test("login falls back to the status when the error body is unreadable", async () => {
  fakeFetch(async () => ({
    ok: false,
    status: 500,
    json: async () => { throw new SyntaxError("bad json"); },
  }));
  const result = await login("alice", "secret");
  assert.deepEqual(result, { success: false, error: "Login failed (500)" });
});

test("login returns an error when the success response has no userId", async () => {
  fakeFetch(async () => ({ ok: true, json: async () => ({}) }));
  const result = await login("alice", "secret");
  assert.equal(result.success, false);
});

test("login returns an error on network failure", async () => {
  fakeFetch(async () => { throw new TypeError("Failed to fetch"); });
  const result = await login("alice", "secret");
  assert.deepEqual(result, { success: false, error: "Failed to fetch" });
});

test("validateForm requires username and password", () => {
  assert.deepEqual(validateForm({ username: "a", password: "b" }), { valid: true });
  assert.equal(validateForm({ username: "a" }).valid, false);
});
