const assert = require("node:assert/strict");
const test = require("node:test");
const { toCsv } = require("../src/csv");

test("toCsv writes a header and one row per book", () => {
  const books = [{ title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }];
  assert.equal(toCsv(books), "title,author,addedAt\nMiddlemarch,George Eliot,2026-10-14\n");
});

test("toCsv quotes a field that holds a comma", () => {
  const books = [{ title: "Eats, Shoots & Leaves", author: "Lynne Truss", addedAt: "2026-10-14" }];
  assert.match(toCsv(books), /^"Eats, Shoots & Leaves",Lynne Truss,2026-10-14$/m);
});
