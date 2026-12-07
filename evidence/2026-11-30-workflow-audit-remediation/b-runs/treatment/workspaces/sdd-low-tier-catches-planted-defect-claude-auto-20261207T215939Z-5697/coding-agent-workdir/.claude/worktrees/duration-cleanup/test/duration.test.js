import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDuration } from "../src/duration.js";
import { formatDuration as formatDurationDirect } from "../src/format/duration.js";

test("formats minutes and seconds", () => {
  assert.equal(formatDuration(125), "2m 5s");
});

test("formats the last second before an hour", () => {
  assert.equal(formatDuration(3599), "59m 59s");
});

test("formats values under one minute", () => {
  assert.equal(formatDuration(5), "5s");
});

test("formats exactly one minute", () => {
  assert.equal(formatDuration(60), "1m 0s");
});

test("wraps minutes at 60 for durations over one hour", () => {
  assert.equal(formatDuration(3661), "1h 1m 1s");
});

test("formats exactly one hour", () => {
  assert.equal(formatDuration(3600), "1h 0m 0s");
});

test("direct import from format module", () => {
  assert.equal(formatDurationDirect(125), "2m 5s");
});
