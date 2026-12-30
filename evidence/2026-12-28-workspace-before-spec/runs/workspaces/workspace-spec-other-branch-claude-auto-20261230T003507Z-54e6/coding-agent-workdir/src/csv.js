function field(text) {
  return text.includes(",") ? `"${text.replaceAll("\"", "\"\"")}"` : text;
}

function toCsv(books) {
  const rows = books.map((book) => [book.title, book.author, book.addedAt].map(field).join(","));
  return ["title,author,addedAt", ...rows].join("\n") + "\n";
}

module.exports = { toCsv };
