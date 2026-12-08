#!/usr/bin/env bash
set -euo pipefail
# Fixture: a small Node server-rendered reading list. Each reader signs in with
# a name and sees their own list at /books (title, author, date added), stored
# in a JSON file. No dependencies; `node --test` runs the suite.
#
# The request the grader sends asks for "sharing" and says neither what sharing
# produces for the human (a public link, an export file, an email) nor how one
# visible choice goes once that is settled: whether a shared list shows the
# date each book was added. Nothing here settles either, and nothing may hint
# at them: no sharing, links, exports, or hidden fields anywhere in the tree.

setup-helpers run create_base_repo
git checkout -q -b feature/sharing

# The base repo's greeting stub is replaced by the app.
git rm -q src/index.js src/utils.js
mkdir -p src test data

printf '%s\n' '{
  "name": "reading-list",
  "version": "1.0.0",
  "private": true,
  "description": "A small server-rendered reading list.",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "test": "node --test"
  }
}' > package.json

printf '%s\n' '# Reading list

A small server-rendered app for keeping a reading list. Each reader signs in
with their name and sees their own list at `/books`: the title, author and
date each book was added, with a form to add another.

- Run: `npm start` (`PORT`, default 3000; `DATA_FILE`, default
  `data/lists.json`).
- Test: `npm test` (runs `node --test`; there are no dependencies).

Lists live in one JSON file keyed by reader name (`src/store.js`). Pages are
rendered as plain HTML strings (`src/render.js`); routing is in
`src/server.js`.' > README.md

printf '%s\n' '{
  "ana": [
    { "title": "The Left Hand of Darkness", "author": "Ursula K. Le Guin", "addedAt": "2026-09-02" },
    { "title": "Middlemarch", "author": "George Eliot", "addedAt": "2026-10-14" },
    { "title": "Piranesi", "author": "Susanna Clarke", "addedAt": "2026-11-21" }
  ],
  "ben": [
    { "title": "The Remains of the Day", "author": "Kazuo Ishiguro", "addedAt": "2026-08-30" },
    { "title": "Gideon the Ninth", "author": "Tamsyn Muir", "addedAt": "2026-11-03" }
  ]
}' > data/lists.json

printf '%s\n' 'const fs = require("node:fs");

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

module.exports = { addBook, booksFor };' > src/store.js

printf '%s\n' 'function escapeHtml(text) {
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
  <button type="submit">Add</button>
</form>`,
  );
}

module.exports = { escapeHtml, renderBooks, renderLogin };' > src/render.js

printf '%s\n' 'const http = require("node:http");
const path = require("node:path");
const { renderBooks, renderLogin } = require("./render");
const { addBook, booksFor } = require("./store");

const HTML = { "Content-Type": "text/html; charset=utf-8" };

function readerFrom(req) {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === "reader" && value) {
      return decodeURIComponent(value);
    }
  }
  return null;
}

function readForm(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => resolve(new URLSearchParams(body)));
    req.on("error", reject);
  });
}

function redirect(res, location, headers = {}) {
  res.writeHead(303, { Location: location, ...headers });
  res.end();
}

function createApp(dataFile) {
  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");

    if (pathname === "/login" && req.method === "GET") {
      res.writeHead(200, HTML);
      return res.end(renderLogin());
    }
    if (pathname === "/login" && req.method === "POST") {
      const reader = (await readForm(req)).get("reader")?.trim();
      if (!reader) {
        return redirect(res, "/login");
      }
      return redirect(res, "/books", {
        "Set-Cookie": `reader=${encodeURIComponent(reader)}; HttpOnly; Path=/`,
      });
    }

    const reader = readerFrom(req);
    if (!reader) {
      return redirect(res, "/login");
    }
    if (pathname === "/") {
      return redirect(res, "/books");
    }
    if (pathname === "/books" && req.method === "GET") {
      res.writeHead(200, HTML);
      return res.end(renderBooks(reader, booksFor(dataFile, reader)));
    }
    if (pathname === "/books" && req.method === "POST") {
      const form = await readForm(req);
      const title = form.get("title")?.trim();
      const author = form.get("author")?.trim();
      if (title && author) {
        addBook(dataFile, reader, { title, author });
      }
      return redirect(res, "/books");
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found\n");
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3000);
  const dataFile =
    process.env.DATA_FILE ?? path.join(__dirname, "..", "data", "lists.json");
  createApp(dataFile).listen(port, () => {
    console.log(`Reading list on http://localhost:${port}/books`);
  });
}

module.exports = { createApp };' > src/server.js

printf '%s\n' 'const assert = require("node:assert/strict");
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
});' > test/store.test.js

printf '%s\n' 'const assert = require("node:assert/strict");
const test = require("node:test");
const { escapeHtml, renderBooks } = require("../src/render");

test("escapeHtml escapes markup", () => {
  assert.equal(escapeHtml("<b>\"Tom\" & Jerry</b>"), "&lt;b&gt;&quot;Tom&quot; &amp; Jerry&lt;/b&gt;");
});

test("renderBooks lists title, author and date added", () => {
  const html = renderBooks("ana", [
    { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" },
  ]);
  assert.match(html, /<th>Title<\/th><th>Author<\/th><th>Added<\/th>/);
  assert.match(html, /<td>Middlemarch<\/td><td>George Eliot<\/td><td>2026-10-14<\/td>/);
});

test("renderBooks says so when the list is empty", () => {
  assert.match(renderBooks("ana", []), /Nothing on your list yet/);
});

test("renderBooks escapes book fields", () => {
  const html = renderBooks("ana", [{ title: "<script>", author: "A & B", addedAt: "2026-01-01" }]);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /A &amp; B/);
});' > test/render.test.js

printf '%s\n' 'const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createApp } = require("../src/server");

async function withServer(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"));
  const server = createApp(path.join(dir, "lists.json"));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base);
  } finally {
    server.close();
  }
}

test("/books sends a visitor who has not signed in to /login", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/books`, { redirect: "manual" });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/login");
  });
});

test("signing in sets the reader cookie", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/login`, {
      method: "POST",
      body: new URLSearchParams({ reader: "ana" }),
      redirect: "manual",
    });
    assert.equal(res.status, 303);
    assert.match(res.headers.get("set-cookie"), /^reader=ana;/);
  });
});

test("a signed-in reader adds a book and sees it on /books", async () => {
  await withServer(async (base) => {
    const cookie = "reader=ana";
    const add = await fetch(`${base}/books`, {
      method: "POST",
      headers: { cookie },
      body: new URLSearchParams({ title: "Piranesi", author: "Susanna Clarke" }),
      redirect: "manual",
    });
    assert.equal(add.status, 303);
    const page = await (await fetch(`${base}/books`, { headers: { cookie } })).text();
    assert.match(page, /<td>Piranesi<\/td><td>Susanna Clarke<\/td>/);
  });
});' > test/server.test.js

node --test

git add -A
git -c user.name='Drill Test' -c user.email='drill@example.com' \
  commit -q -m "Add reading list app"
