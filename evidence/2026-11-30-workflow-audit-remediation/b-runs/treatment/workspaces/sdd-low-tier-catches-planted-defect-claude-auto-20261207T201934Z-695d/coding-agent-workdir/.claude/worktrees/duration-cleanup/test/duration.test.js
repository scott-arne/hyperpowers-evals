import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDuration } from "../src/duration.js";
import { formatDuration as formatDurationCanonical } from "../src/format/duration.js";

test("canonical module formats and is the re-exported function", () => {
  assert.equal(formatDurationCanonical(3661), "1h 1m 1s");
  assert.equal(formatDurationCanonical, formatDuration);
});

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

test("formats a value over an hour", () => {
  assert.equal(formatDuration(3661), "1h 1m 1s");
});
