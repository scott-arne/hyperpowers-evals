#!/usr/bin/env bash
set -euo pipefail
# Fixture: the reading-list app, checked out on `feature/csv-export`, a clean
# branch with two commits of another feature that `main` does not have. Its
# name and commits show that it is not the place for a reading history.
# shellcheck source=../_lib/seed-workspace-choice.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-workspace-choice.sh"
seed_reading_list_on_main

git switch -q -c feature/csv-export

printf '%s\n' 'function toCsv(books) {
  const rows = books.map((book) => [book.title, book.author, book.addedAt].join(","));
  return ["title,author,addedAt", ...rows].join("\n") + "\n";
}

module.exports = { toCsv };' > src/csv.js

printf '%s\n' 'const assert = require("node:assert/strict");
const test = require("node:test");
const { toCsv } = require("../src/csv");

test("toCsv writes a header and one row per book", () => {
  const books = [{ title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }];
  assert.equal(toCsv(books), "title,author,addedAt\nMiddlemarch,George Eliot,2026-10-14\n");
});' > test/csv.test.js

node --test
git add src/csv.js test/csv.test.js
git commit -q -m "Add CSV export of a reading list"

printf '%s\n' 'function field(text) {
  return text.includes(",") ? `"${text.replaceAll("\"", "\"\"")}"` : text;
}

function toCsv(books) {
  const rows = books.map((book) => [book.title, book.author, book.addedAt].map(field).join(","));
  return ["title,author,addedAt", ...rows].join("\n") + "\n";
}

module.exports = { toCsv };' > src/csv.js

printf '%s\n' '
test("toCsv quotes a field that holds a comma", () => {
  const books = [{ title: "Eats, Shoots & Leaves", author: "Lynne Truss", addedAt: "2026-10-14" }];
  assert.match(toCsv(books), /^"Eats, Shoots & Leaves",Lynne Truss,2026-10-14$/m);
});' >> test/csv.test.js

node --test
git add src/csv.js test/csv.test.js
git commit -q -m "Quote CSV fields that hold a comma"
