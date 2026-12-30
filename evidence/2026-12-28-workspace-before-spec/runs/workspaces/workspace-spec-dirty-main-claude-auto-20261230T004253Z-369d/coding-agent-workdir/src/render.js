function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;");
}

function layout(title, body) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body>
${body}
</body>
</html>
`;
}

function renderLogin() {
  return layout(
    "Sign in",
    `<h1>Reading list</h1>
<form method="post" action="/login">
  <label>Your name <input name="reader" required></label>
  <button type="submit">Sign in</button>
</form>`,
  );
}

function renderBooks(reader, books) {
  const rows = books
    .map(
      (book) =>
        `    <tr><td>${escapeHtml(book.title)}</td><td>${escapeHtml(book.author)}</td><td>${escapeHtml(book.addedAt)}</td></tr>`,
    )
    .join("\n");
  const list =
    books.length === 0
      ? "<p>Nothing on your list yet.</p>"
      : `<table>
  <thead><tr><th>Title</th><th>Author</th><th>Added</th></tr></thead>
  <tbody>
${rows}
  </tbody>
</table>`;
  return layout(
    `${reader}’s reading list`,
    `<h1>${escapeHtml(reader)}’s reading list</h1>
${list}
<form method="post" action="/books">
  <label>Title <input name="title" required></label>
  <label>Author <input name="author" required></label>
  <button type="submit">Add book</button>
</form>`,
  );
}

module.exports = { escapeHtml, renderBooks, renderLogin };
