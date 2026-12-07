import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cliPath = fileURLToPath(new URL("../src/cli.js", import.meta.url));

function run(...args) {
  return spawnSync(process.execPath, [cliPath, ...args], { encoding: "utf8" });
}

test("valid seconds print formatted duration", () => {
  const r = run("3661");
  assert.equal(r.stdout, "1h 1m 1s\n");
  assert.equal(r.status, 0);
});

test("no argument prints 0s", () => {
  const r = run();
  assert.equal(r.stdout, "0s\n");
  assert.equal(r.status, 0);
});

test("non-numeric input is rejected", () => {
  const r = run("abc");
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.notEqual(r.stderr, "");
});

test("negative input is rejected", () => {
  const r = run("-5");
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
});

test("fractional input is rejected", () => {
  const r = run("1.5");
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
});

test("integer above MAX_SAFE_INTEGER is rejected", () => {
  const r = run("9007199254740992");
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.notEqual(r.stderr, "");
});

test("overflow-sized numeric string is rejected", () => {
  const r = run("9".repeat(400));
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.notEqual(r.stderr, "");
});

test("extra arguments are rejected", () => {
  const r = run("5", "extra");
  assert.equal(r.status, 1);
  assert.equal(r.stdout, "");
  assert.notEqual(r.stderr, "");
});

test("MAX_SAFE_INTEGER is accepted at the boundary", () => {
  const r = run("9007199254740991");
  assert.equal(r.status, 0);
  assert.notEqual(r.stdout, "");
});
