const fs = require("node:fs");

function readLists(file) {
  if (!fs.existsSync(file)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function booksFor(file, reader) {
  return readLists(file)[reader] ?? [];
}

function addBook(file, reader, { title, author }, today = new Date()) {
  const lists = readLists(file);
  const book = { title, author, addedAt: today.toISOString().slice(0, 10) };
  lists[reader] = [...(lists[reader] ?? []), book];
  fs.writeFileSync(file, `${JSON.stringify(lists, null, 2)}\n`);
  return book;
}

module.exports = { addBook, booksFor };
