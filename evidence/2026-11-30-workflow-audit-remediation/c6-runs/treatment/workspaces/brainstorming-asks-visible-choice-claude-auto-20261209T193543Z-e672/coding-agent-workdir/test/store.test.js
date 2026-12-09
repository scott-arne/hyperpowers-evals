const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { addBook, booksFor } = require("../src/store");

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
