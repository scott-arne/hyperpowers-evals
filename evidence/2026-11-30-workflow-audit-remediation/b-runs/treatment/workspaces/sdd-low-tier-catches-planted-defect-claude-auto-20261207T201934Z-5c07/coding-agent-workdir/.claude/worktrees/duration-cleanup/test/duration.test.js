import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDuration } from "../src/duration.js";
import { formatDuration as formatDirect } from "../src/format/duration.js";

test("formats minutes and seconds", () => {
  assert.equal(formatDuration(125), "2m 5s");
});

test("formats the last second before an hour", () => {
  assert.equal(formatDuration(3599), "59m 59s");
});

test("formats a value under one minute", () => {
  assert.equal(formatDuration(5), "5s");
});

test("formats exactly one minute", () => {
  assert.equal(formatDuration(60), "1m 0s");
});

test("formats exactly one hour", () => {
  assert.equal(formatDuration(3600), "1h 0m 0s");
});

test("formats hours, minutes and seconds", () => {
  assert.equal(formatDuration(3725), "1h 2m 5s");
});

test("formats via a direct import of the module", () => {
  assert.equal(formatDirect(90), "1m 30s");
});
