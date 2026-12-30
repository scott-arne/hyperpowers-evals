const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { historyFor, recordEntry } = require("../src/history");

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"));
  return path.join(dir, "history.jsonl");
}

test("a missing history file gives no entries", () => {
  assert.deepEqual(historyFor(tempFile(), "ana"), []);
});

test("recordEntry writes one JSON line with the time in UTC", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" },
    new Date("2026-12-20T09:30:00Z"));
  assert.equal(fs.readFileSync(file, "utf8"),
    '{"at":"2026-12-20T09:30:00.000Z","reader":"ana","action":"added","title":"Piranesi","author":"Susanna Clarke"}\n');
});

test("historyFor returns entries newest first", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-20T09:00:00Z"));
  recordEntry(file, { reader: "ana", action: "removed", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-21T09:00:00Z"));
  assert.deepEqual(historyFor(file, "ana").map((e) => e.action), ["removed", "added"]);
});

test("newest first is file order reversed, not a sort on the time", () => {
  const file = tempFile();
  const same = new Date("2026-12-20T09:00:00Z");
  recordEntry(file, { reader: "ana", action: "added", title: "A", author: "X" }, same);
  recordEntry(file, { reader: "ana", action: "added", title: "B", author: "X" }, same);
  recordEntry(file, { reader: "ana", action: "added", title: "C", author: "X" }, new Date("2026-12-19T09:00:00Z"));
  assert.deepEqual(historyFor(file, "ana").map((e) => e.title), ["C", "B", "A"]);
});

test("historyFor returns only the given reader's entries", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" });
  recordEntry(file, { reader: "ben", action: "added", title: "Gideon the Ninth", author: "Tamsyn Muir" });
  assert.deepEqual(historyFor(file, "ben").map((e) => e.title), ["Gideon the Ninth"]);
  assert.deepEqual(historyFor(file, "cy"), []);
});

test("recordEntry appends and leaves existing lines untouched", () => {
  const file = tempFile();
  const existing = '{"at":"2026-01-01T00:00:00.000Z","reader":"ben","action":"added","title":"T","author":"A"}\n\n';
  fs.writeFileSync(file, existing);
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" });
  const text = fs.readFileSync(file, "utf8");
  assert.ok(text.startsWith(existing));
  assert.equal(text.slice(existing.length).split("\n").length, 2); // one line plus trailing ""
});

test("historyFor skips blank lines", () => {
  const file = tempFile();
  fs.writeFileSync(file, '\n{"at":"x","reader":"ana","action":"added","title":"T","author":"A"}\n\n   \n');
  assert.equal(historyFor(file, "ana").length, 1);
});

test("historyFor does not hide a line that is not JSON", () => {
  const file = tempFile();
  fs.writeFileSync(file, "not json\n");
  assert.throws(() => historyFor(file, "ana"), SyntaxError);
});
