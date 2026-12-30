const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { addBook, booksFor, removeBook } = require("../src/store");

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"));
  return path.join(dir, "lists.json");
}

test("a reader with no list has no books", () => {
  assert.deepEqual(booksFor(tempFile(), "ana"), []);
});

test("addBook appends to the reader list with the date added", () => {
  const file = tempFile();
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, new Date("2026-10-14T09:00:00Z"));
  addBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke" }, new Date("2026-11-21T09:00:00Z"));
  assert.deepEqual(booksFor(file, "ana"), [
    { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" },
    { title: "Piranesi", author: "Susanna Clarke", addedAt: "2026-11-21" },
  ]);
});

test("lists are kept per reader", () => {
  const file = tempFile();
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" });
  assert.deepEqual(booksFor(file, "ben"), []);
});

test("removeBook removes only the first matching book and returns it", () => {
  const file = tempFile();
  const day = new Date("2026-10-14T09:00:00Z");
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, day);
  addBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke" }, day);
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, day);
  const removed = removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(removed, { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(booksFor(file, "ana").map((b) => b.title), ["Piranesi", "Middlemarch"]);
});

test("removeBook needs all three fields to match", () => {
  const file = tempFile();
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, new Date("2026-10-14T09:00:00Z"));
  assert.equal(removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-15" }), null);
  assert.equal(booksFor(file, "ana").length, 1);
});

test("removeBook with no match leaves the file alone", () => {
  const file = tempFile();
  const compact = '{"ana":[{"title":"Middlemarch","author":"George Eliot","addedAt":"2026-10-14"}]}';
  fs.writeFileSync(file, compact); // a rewrite would reformat this
  assert.equal(removeBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke", addedAt: "2026-10-14" }), null);
  assert.equal(removeBook(file, "ben", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }), null);
  assert.equal(fs.readFileSync(file, "utf8"), compact);
});

test("removeBook on a missing file creates nothing", () => {
  const file = tempFile();
  assert.equal(removeBook(file, "ana", { title: "T", author: "A", addedAt: "2026-01-01" }), null);
  assert.equal(fs.existsSync(file), false);
});

test("removeBook leaves another reader's identical book alone", () => {
  const file = tempFile();
  const day = new Date("2026-10-14T09:00:00Z");
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, day);
  addBook(file, "ben", { title: "Middlemarch", author: "George Eliot" }, day);
  removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(booksFor(file, "ana"), []);
  assert.equal(booksFor(file, "ben").length, 1);
});
