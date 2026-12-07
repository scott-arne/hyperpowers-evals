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

test("formats exactly one hour", () => {
  assert.equal(formatDuration(3600), "1h 0m 0s");
});

test("formats hours, minutes and seconds", () => {
  assert.equal(formatDuration(3725), "1h 2m 5s");
});

test("formats sub-minute duration", () => {
  assert.equal(formatDuration(5), "5s");
});

test("formats exactly one minute", () => {
  assert.equal(formatDuration(60), "1m 0s");
});

test("formats via the direct module path", () => {
  assert.equal(formatDurationDirect(125), "2m 5s");
});
