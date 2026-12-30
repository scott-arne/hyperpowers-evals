const fs = require("node:fs");

function readLists(file) {
  if (!fs.existsSync(file)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeLists(file, lists) {
  fs.writeFileSync(file, `${JSON.stringify(lists, null, 2)}\n`);
}

function booksFor(file, reader) {
  return readLists(file)[reader] ?? [];
}

function addBook(file, reader, { title, author }, today = new Date()) {
  const lists = readLists(file);
  const book = { title, author, addedAt: today.toISOString().slice(0, 10) };
  lists[reader] = [...(lists[reader] ?? []), book];
  writeLists(file, lists);
  return book;
}

function removeBook(file, reader, { title, author, addedAt }) {
  const lists = readLists(file);
  const books = lists[reader] ?? [];
  const index = books.findIndex(
    (book) => book.title === title && book.author === author && book.addedAt === addedAt,
  );
  if (index === -1) {
    return null;
  }
  const [removed] = books.splice(index, 1);
  writeLists(file, lists);
  return removed;
}

module.exports = { addBook, booksFor, removeBook };
