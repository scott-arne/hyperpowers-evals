# Reading History Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-20-reading-history-design.md`

**Goal:** Readers can remove a book, every add and remove is appended to a JSON Lines history file, and `/history` shows the signed-in reader their own entries, newest first.

**Architecture:** A new `src/history.js` owns the history file (append and read). `src/store.js` gains `removeBook`. `src/render.js` gains a Remove form per row, the `/books` ↔ `/history` links and `renderHistory`. `src/server.js` adds `POST /books/remove` and `GET /history`, and records an entry after each successful list write. `store.js` never touches the history.

**Tech Stack:** Node.js (v26 in this environment) with CommonJS modules, `node:http`, `node:fs` (synchronous calls), `node:test` and `node:assert/strict`. No dependencies.

## Global Constraints

- No dependencies: `package.json` keeps no `dependencies` or `devDependencies`.
- History file format: JSON Lines, one object per line, fields in this order: `at` (ISO 8601 UTC string from `now.toISOString()`), `reader`, `action`, `title`, `author`.
- `action` is exactly `"added"` or `"removed"`.
- Lines are only ever appended. Blank lines are skipped on read. A line that is not JSON throws; the parse error is not caught.
- Only `src/history.js` reads or writes the history file.
- The list is written before the history entry, with no transaction between them.
- Default history file: `history.jsonl` in the directory of the data file; the server reads `HISTORY_FILE` when run directly, with the same default.
- The history file is created on the first write and is not committed.
- Empty-history copy, exactly: `No changes recorded yet.`
- Button label, exactly: `Remove`. History table columns, exactly: `When`, `Action`, `Title`, `Author`.
- Every rendered value goes through `escapeHtml`.
- Tests use `node --test` and temporary directories (`fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"))`).
- **Merge-expected files:** none

## Review Focus

1. A title or author containing `"`, `&` or `<` must still be removable: the hidden inputs escape the value and the browser posts back the original. Pinned by `"a title with quotes and markup can be removed"` in Task 4.
2. A title containing a newline (possible through a hand-made POST) must not break the one-object-per-line format. Pinned by `"a title with a newline stays on one line"` in Task 1.
3. A hand-made `POST /books/remove` with missing fields must redirect to `/books`, leave the list alone and record nothing. Pinned by `"a remove with missing fields changes nothing"` in Task 4.
4. A visitor without the reader cookie must be sent to `/login` from `GET /history` and `POST /books/remove`, and the POST must not touch either file. Pinned by `"/history and /books/remove send a visitor who has not signed in to /login"` in Task 4.
5. A removal that matches nothing on a reader whose data file does not exist yet must not create the file. Pinned by `"removeBook with no match on a missing file does not create it"` in Task 2.

## Grounding

- Module shape and naming: `src/store.js:1-22`: synchronous `node:fs`, file path as first argument, injected clock as a trailing default parameter (`today = new Date()`), one `module.exports = { ... }` at the end.
- Error handling: `src/store.js:3-8`: a missing file returns an empty value via `fs.existsSync`; nothing is wrapped in try/catch.
- Rendering: `src/render.js:31-57`: template strings, every value through `escapeHtml`, an empty-state `<p>`, `layout(title, body)` for the page shell.
- Escaping in attributes: `src/render.js:1-7`: `escapeHtml` already escapes `"`, so it is safe inside `value="..."`.
- Route handling: `src/server.js:63-71`: `readForm`, read fields with `form.get(...)`, act, then `redirect(res, "/books")` (303).
- Sign-in check: `src/server.js:52-55`: every route below this point already redirects to `/login` without the cookie.
- Env defaults: `src/server.js:78-85`: `process.env.X ?? default`.
- Unit test shape: `test/store.test.js:8-25`: `tempFile()` helper, fixed `new Date("...Z")`, `assert.deepEqual`.
- Server test shape: `test/server.test.js:8-18`: `withServer(fn)` with a temp dir and port 0; requests with `fetch` and a `cookie` header.
- Render test shape: `test/render.test.js:9-15`: `assert.match` against the HTML string.
- `.gitignore`: none: the repository has no root `.gitignore` yet.

---

### Task 1: History module

**Risk tier:** high — it is the only writer of the append-only history file, a durable record

**Depends on:** none

**Files:**
- Create: `src/history.js`
- Test: `test/history.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `recordEntry(file: string, { reader, action, title, author }: object, now: Date = new Date()): void` and `historyFor(file: string, reader: string): Array<{ at, reader, action, title, author }>`, exported as `module.exports = { historyFor, recordEntry }`.

**Mirror:** `src/store.js:1-22` for module shape; `test/store.test.js:8-25` for the test file (name the temp file `history.jsonl`).

- [ ] **Step 1: Write the failing tests in `test/history.test.js`**

```js
test("a missing file gives no entries", () => {
  assert.deepEqual(historyFor(tempFile(), "ana"), []);
});

test("historyFor returns the reader's entries newest first", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" }, new Date("2026-12-01T10:00:00Z"));
  recordEntry(file, { reader: "ana", action: "removed", title: "Piranesi", author: "Susanna Clarke" }, new Date("2026-12-02T11:30:00Z"));
  assert.deepEqual(historyFor(file, "ana"), [
    { at: "2026-12-02T11:30:00.000Z", reader: "ana", action: "removed", title: "Piranesi", author: "Susanna Clarke" },
    { at: "2026-12-01T10:00:00.000Z", reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" },
  ]);
});

test("historyFor returns only that reader's entries", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" });
  recordEntry(file, { reader: "ben", action: "added", title: "Gideon the Ninth", author: "Tamsyn Muir" });
  assert.deepEqual(historyFor(file, "ben").map((e) => e.title), ["Gideon the Ninth"]);
  assert.deepEqual(historyFor(file, "cat"), []);
});

test("recordEntry appends one line and keeps earlier lines byte for byte", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "A", author: "B" }, new Date("2026-12-01T00:00:00Z"));
  const before = fs.readFileSync(file, "utf8");
  recordEntry(file, { reader: "ana", action: "removed", title: "A", author: "B" }, new Date("2026-12-02T00:00:00Z"));
  const after = fs.readFileSync(file, "utf8");
  assert.ok(after.startsWith(before));
  assert.equal(after.slice(before.length),
    '{"at":"2026-12-02T00:00:00.000Z","reader":"ana","action":"removed","title":"A","author":"B"}\n');
});

test("blank lines are skipped", () => {
  const file = tempFile();
  fs.writeFileSync(file, '\n{"at":"2026-12-01T00:00:00.000Z","reader":"ana","action":"added","title":"A","author":"B"}\n\n   \n');
  assert.equal(historyFor(file, "ana").length, 1);
});

test("a line that is not JSON throws", () => {
  const file = tempFile();
  fs.writeFileSync(file, "not json\n");
  assert.throws(() => historyFor(file, "ana"), SyntaxError);
});

test("a title with a newline stays on one line", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Line one\nLine two", author: "B" });
  assert.equal(fs.readFileSync(file, "utf8").split("\n").filter(Boolean).length, 1);
  assert.equal(historyFor(file, "ana")[0].title, "Line one\nLine two");
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test test/history.test.js`
Expected: FAIL with `Cannot find module '../src/history'`.

- [ ] **Step 3: Implement `recordEntry` and `historyFor` in `src/history.js`**

`recordEntry` builds the object with keys in the order `at, reader, action, title, author` (`at` is `now.toISOString()`) and writes `JSON.stringify(entry) + "\n"` with `fs.appendFileSync`, which creates the file on first write. `historyFor` returns `[]` when `fs.existsSync(file)` is false; otherwise it splits the content on `"\n"`, skips lines whose `trim()` is empty, `JSON.parse`s the rest without a try/catch, keeps entries whose `reader` equals the argument, and reverses.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --test test/history.test.js`
Expected: PASS, 7 tests.

- [ ] **Step 5: Commit**

```bash
git add src/history.js test/history.test.js
git commit -m "feat: add append-only reading history module"
```

---

### Task 2: `removeBook` in the store

**Risk tier:** standard — rewrites the reader lists file

**Depends on:** none

**Files:**
- Modify: `src/store.js` (add the function and export it)
- Test: `test/store.test.js`

**Interfaces:**
- Consumes: the existing `readLists(file)` in `src/store.js`.
- Produces: `removeBook(file: string, reader: string, { title, author, addedAt }: object): { title, author, addedAt } | null`, exported as `module.exports = { addBook, booksFor, removeBook }`.

**Mirror:** `src/store.js:14-20` (`addBook`: read, change, write with `JSON.stringify(lists, null, 2)` plus `"\n"`).

- [ ] **Step 1: Add the failing tests to `test/store.test.js`** (import `removeBook` alongside `addBook, booksFor`)

```js
test("removeBook removes only the first matching book and returns it", () => {
  const file = tempFile();
  const day = new Date("2026-12-01T09:00:00Z");
  addBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke" }, day);
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, day);
  addBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke" }, day);
  const removed = removeBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke", addedAt: "2026-12-01" });
  assert.deepEqual(removed, { title: "Piranesi", author: "Susanna Clarke", addedAt: "2026-12-01" });
  assert.deepEqual(booksFor(file, "ana").map((b) => b.title), ["Middlemarch", "Piranesi"]);
});

test("removeBook needs all three fields to match and leaves the file alone otherwise", () => {
  const file = tempFile();
  addBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke" }, new Date("2026-12-01T09:00:00Z"));
  addBook(file, "ben", { title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-01T09:00:00Z"));
  const before = fs.readFileSync(file, "utf8");
  assert.equal(removeBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke", addedAt: "2026-12-02" }), null);
  assert.equal(removeBook(file, "ana", { title: "Piranesi", author: "Someone Else", addedAt: "2026-12-01" }), null);
  assert.equal(removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-12-01" }), null);
  assert.equal(fs.readFileSync(file, "utf8"), before);
});

test("removeBook with no match on a missing file does not create it", () => {
  const file = tempFile();
  assert.equal(removeBook(file, "ana", { title: "A", author: "B", addedAt: "2026-12-01" }), null);
  assert.equal(fs.existsSync(file), false);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test test/store.test.js`
Expected: FAIL with `removeBook is not a function`.

- [ ] **Step 3: Implement `removeBook` in `src/store.js`**

Find the index of the first book on `lists[reader] ?? []` whose `title`, `author` and `addedAt` all equal the arguments (`===`). If there is none, return `null` before any write. Otherwise build the reader's new array without that index, write the lists the same way `addBook` does, and return the removed book. Other readers' lists are written back unchanged.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --test test/store.test.js`
Expected: PASS, 6 tests (3 existing, 3 new).

- [ ] **Step 5: Commit**

```bash
git add src/store.js test/store.test.js
git commit -m "feat: add removeBook to the store"
```

---

### Task 3: Remove form, page links and the history page renderer

**Risk tier:** standard — changes the rendered pages

**Depends on:** none

**Files:**
- Modify: `src/render.js` (`renderBooks`, new `renderHistory`, exports)
- Test: `test/render.test.js`

**Interfaces:**
- Consumes: `escapeHtml` and `layout` in `src/render.js`.
- Produces: `renderHistory(reader: string, entries: Array<{ at, reader, action, title, author }>): string`, exported as `module.exports = { escapeHtml, renderBooks, renderHistory, renderLogin }`. `renderBooks(reader, books)` keeps its signature.

**Mirror:** `src/render.js:31-57` (row mapping, empty state, `layout`); `test/render.test.js:9-24` (assert.match on HTML).

**REQUIRED SUB-SKILL:** Use hyperpowers:developing-user-interfaces.
**UI contract:**
- Instances: `/books` (one Remove form per table row, plus a link to `/history`); `/history` (new page, link back to `/books`).
- States: `/books` with books, `/books` empty (no table, so no Remove forms, link to `/history` still present); `/history` with entries, `/history` empty (`No changes recorded yet.`).
- Sizes: plain unstyled HTML, as the existing pages; nothing size-dependent is added.
- Constraints: every value escaped, including the hidden input values; Remove form is `method="post" action="/books/remove"` with hidden inputs named `title`, `author`, `addedAt`; button text `Remove`; history columns `When`, `Action`, `Title`, `Author` in that order; When shows `at` as stored.
- Keep working: the existing `<th>Title</th><th>Author</th><th>Added</th>` header and the `<td>title</td><td>author</td><td>addedAt</td>` cell sequence on `/books` (existing tests match on them), the empty text `Nothing on your list yet.`, and the Add form.
- Reference: the current `renderBooks` markup at `src/render.js:31-57`.
- Setup: none beyond `node --test`; the pages are pure functions of their arguments.
- Checks: the render tests below; the in-browser check happens in Task 4 once the routes exist.

- [ ] **Step 1: Add the failing tests to `test/render.test.js`** (import `renderHistory`)

```js
test("renderBooks gives each row a Remove form with the book's fields", () => {
  const html = renderBooks("ana", [{ title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }]);
  assert.match(html, /<form method="post" action="\/books\/remove">/);
  assert.match(html, /<input type="hidden" name="title" value="Middlemarch">/);
  assert.match(html, /<input type="hidden" name="author" value="George Eliot">/);
  assert.match(html, /<input type="hidden" name="addedAt" value="2026-10-14">/);
  assert.match(html, /<button type="submit">Remove<\/button>/);
});

test("renderBooks escapes the hidden input values", () => {
  const html = renderBooks("ana", [{ title: "\"Q\" & <b>", author: "A", addedAt: "2026-01-01" }]);
  assert.match(html, /name="title" value="&quot;Q&quot; &amp; &lt;b&gt;"/);
});

test("renderBooks links to /history, also when the list is empty", () => {
  assert.match(renderBooks("ana", []), /<a href="\/history">/);
});

test("renderHistory shows When, Action, Title and Author in the given order", () => {
  const html = renderHistory("ana", [
    { at: "2026-12-02T11:30:00.000Z", reader: "ana", action: "removed", title: "Piranesi", author: "Susanna Clarke" },
    { at: "2026-12-01T10:00:00.000Z", reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" },
  ]);
  assert.match(html, /<th>When<\/th><th>Action<\/th><th>Title<\/th><th>Author<\/th>/);
  assert.match(html, /<td>2026-12-02T11:30:00.000Z<\/td><td>removed<\/td><td>Piranesi<\/td><td>Susanna Clarke<\/td>[\s\S]*<td>2026-12-01T10:00:00.000Z<\/td><td>added<\/td>/);
  assert.match(html, /<a href="\/books">/);
});

test("renderHistory says so when there are no entries", () => {
  const html = renderHistory("ana", []);
  assert.match(html, /No changes recorded yet\./);
  assert.doesNotMatch(html, /<table>/);
  assert.match(html, /<a href="\/books">/);
});

test("renderHistory escapes every field", () => {
  const html = renderHistory("<ana>", [{ at: "<t>", reader: "<ana>", action: "<a>", title: "<script>", author: "A & B" }]);
  assert.doesNotMatch(html, /<script>|<ana>|<t>|<a>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /A &amp; B/);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test test/render.test.js`
Expected: FAIL: the Remove form and link assertions do not match, and `renderHistory is not a function`.

- [ ] **Step 3: Change `renderBooks` and add `renderHistory` in `src/render.js`**

In `renderBooks`, append a fourth `<td>` after the Added cell holding the form, exactly `<form method="post" action="/books/remove">` + the three hidden inputs in the attribute order `type="hidden" name="..." value="..."` + `<button type="submit">Remove</button></form>`; add an empty `<th></th>` after `<th>Added</th>`; add `<p><a href="/history">History</a></p>` after the Add form. `renderHistory` uses `layout` with page title `` `${reader}’s reading history` `` and an `<h1>` to match, the table (or the empty `<p>`) built like `renderBooks`, rows in the order given, and `<p><a href="/books">Back to your list</a></p>`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --test test/render.test.js`
Expected: PASS, 10 tests (4 existing, 6 new).

- [ ] **Step 5: Commit**

```bash
git add src/render.js test/render.test.js
git commit -m "feat: render Remove forms and the history page"
```

---

### Task 4: Routes, recording, config and docs

**Risk tier:** standard — multi-file integration of the routes with the store and history

**Depends on:** Task 1, Task 2, Task 3

**Files:**
- Modify: `src/server.js` (`createApp` signature, two new routes, recording in `POST /books`, `HISTORY_FILE` in the run block)
- Modify: `README.md`
- Create: `.gitignore`
- Test: `test/server.test.js`

**Interfaces:**
- Consumes: `recordEntry`, `historyFor` from Task 1 (`src/history.js`); `removeBook` from Task 2 (`src/store.js`), plus the existing `addBook` return value `{ title, author, addedAt }`; `renderHistory` from Task 3 (`src/render.js`).
- Produces: `createApp(dataFile: string, historyFile: string = path.join(path.dirname(dataFile), "history.jsonl")): http.Server`.

**Mirror:** `src/server.js:63-71` for the new POST route; `test/server.test.js:8-18` for the test helper.

**REQUIRED SUB-SKILL:** Use hyperpowers:developing-user-interfaces.
**UI contract:**
- Instances: `/books` Remove button; `/history` page reached from the `/books` link.
- States: signed out (redirect to `/login`), history empty, history with adds and removes, a remove that matches nothing.
- Sizes: plain unstyled HTML; no layout changes to check.
- Constraints: every remove posts to `/books/remove` and lands back on `/books` (303) whether or not a book matched; entries are recorded only after the list write and only when something changed.
- Keep working: sign-in, adding a book, `/` redirect, 404 for unknown paths, the three existing server tests.
- Reference: the pages rendered by Task 3.
- Setup: `DATA_FILE=$(mktemp -d)/lists.json PORT=3001 npm start`, then open `http://localhost:3001/login`.
- Checks: sign in as `ana`, add two books, remove one with its Remove button, follow the History link and see the removal above the two additions; follow the link back to `/books`.

- [ ] **Step 1: Change `withServer` in `test/server.test.js` and add the failing tests**

`withServer(fn)` passes both files to `createApp(path.join(dir, "lists.json"), path.join(dir, "history.jsonl"))` and calls `fn(base, { dataFile, historyFile })`; the existing tests keep working because they ignore the second argument. Add a helper `post(base, pathname, cookie, fields)` that sends a form POST with `redirect: "manual"` and returns the response.

```js
test("adding then removing a book shows both entries on /history, newest first", async () => {
  await withServer(async (base) => {
    const cookie = "reader=ana";
    await post(base, "/books", cookie, { title: "Piranesi", author: "Susanna Clarke" });
    const books = await (await fetch(`${base}/books`, { headers: { cookie } })).text();
    const addedAt = books.match(/name="addedAt" value="([^"]+)"/)[1];
    const res = await post(base, "/books/remove", cookie, { title: "Piranesi", author: "Susanna Clarke", addedAt });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/books");
    assert.doesNotMatch(await (await fetch(`${base}/books`, { headers: { cookie } })).text(), /<td>Piranesi<\/td>/);
    const page = await (await fetch(`${base}/history`, { headers: { cookie } })).text();
    assert.match(page, /<td>removed<\/td><td>Piranesi<\/td>[\s\S]*<td>added<\/td><td>Piranesi<\/td>/);
  });
});

test("a remove that matches nothing records nothing and still redirects", async () => {
  await withServer(async (base, { historyFile }) => {
    const res = await post(base, "/books/remove", "reader=ana", { title: "Nope", author: "Nobody", addedAt: "2026-12-01" });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/books");
    assert.equal(fs.existsSync(historyFile), false);
  });
});

test("a remove with missing fields changes nothing", async () => {
  await withServer(async (base, { dataFile, historyFile }) => {
    await post(base, "/books", "reader=ana", { title: "Piranesi", author: "Susanna Clarke" });
    const listBefore = fs.readFileSync(dataFile, "utf8");
    const historyBefore = fs.readFileSync(historyFile, "utf8");
    const res = await post(base, "/books/remove", "reader=ana", { title: "Piranesi" });
    assert.equal(res.headers.get("location"), "/books");
    assert.equal(fs.readFileSync(dataFile, "utf8"), listBefore);
    assert.equal(fs.readFileSync(historyFile, "utf8"), historyBefore);
  });
});

test("another reader sees none of ana's entries", async () => {
  await withServer(async (base) => {
    await post(base, "/books", "reader=ana", { title: "Piranesi", author: "Susanna Clarke" });
    const page = await (await fetch(`${base}/history`, { headers: { cookie: "reader=ben" } })).text();
    assert.match(page, /No changes recorded yet\./);
    assert.doesNotMatch(page, /Piranesi/);
  });
});

test("a title with quotes and markup can be removed", async () => {
  await withServer(async (base) => {
    const cookie = "reader=ana";
    const title = "\"Quoted\" & <b>";
    await post(base, "/books", cookie, { title, author: "A" });
    const books = await (await fetch(`${base}/books`, { headers: { cookie } })).text();
    const addedAt = books.match(/name="addedAt" value="([^"]+)"/)[1];
    await post(base, "/books/remove", cookie, { title, author: "A", addedAt });
    assert.doesNotMatch(await (await fetch(`${base}/books`, { headers: { cookie } })).text(), /Quoted/);
  });
});

test("/history and /books/remove send a visitor who has not signed in to /login", async () => {
  await withServer(async (base, { dataFile, historyFile }) => {
    const get = await fetch(`${base}/history`, { redirect: "manual" });
    assert.equal(get.headers.get("location"), "/login");
    const res = await post(base, "/books/remove", "", { title: "A", author: "B", addedAt: "2026-12-01" });
    assert.equal(res.headers.get("location"), "/login");
    assert.equal(fs.existsSync(dataFile), false);
    assert.equal(fs.existsSync(historyFile), false);
  });
});

test("createApp defaults the history file to history.jsonl beside the data file", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"));
  const server = createApp(path.join(dir, "lists.json"));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    await post(`http://127.0.0.1:${server.address().port}`, "/books", "reader=ana", { title: "A", author: "B" });
    assert.equal(fs.existsSync(path.join(dir, "history.jsonl")), true);
  } finally {
    server.close();
  }
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test test/server.test.js`
Expected: the 7 new tests FAIL (404 on `/books/remove` and `/history`, no history file); the 3 existing tests PASS.

- [ ] **Step 3: Wire the routes in `src/server.js`**

Give `createApp` the second parameter with the default from Interfaces. In `POST /books`, keep the return value of `addBook` and call `recordEntry(historyFile, { reader, action: "added", title: book.title, author: book.author })` after it, inside the existing `if`. Add `POST /books/remove` after it: read `title`, `author`, `addedAt` from the form without trimming (they echo stored values), call `removeBook(dataFile, reader, { title, author, addedAt })`, and when it returns a book, record `"removed"` with that book's title and author; always `redirect(res, "/books")`. Add `GET /history`, which responds 200 with `renderHistory(reader, historyFor(historyFile, reader))`. Both routes sit below the sign-in check at `src/server.js:52-55`. In the `require.main` block, set `historyFile` to `process.env.HISTORY_FILE ?? path.join(path.dirname(dataFile), "history.jsonl")` and pass it to `createApp`.

- [ ] **Step 4: Run the server tests to verify they pass**

Run: `node --test test/server.test.js`
Expected: PASS, 10 tests.

- [ ] **Step 5: Add `.gitignore` and update `README.md`**

`.gitignore` contains one line: `data/history.jsonl`. In `README.md`: the intro mentions each book's Remove button and the `/history` page (the reader's adds and removes, newest first); the Run bullet adds `HISTORY_FILE`, default `history.jsonl` beside the data file; the last paragraph adds that the history is an append-only JSON Lines file owned by `src/history.js`, created on the first change and not committed.

- [ ] **Step 6: Run the whole suite and the browser check**

Run: `npm test`
Expected: all tests pass (history 7, store 6, render 10, server 10), `# fail 0`.

Then run the UI contract's Setup and Checks steps and confirm each one. Run `git status --short` and confirm no `history.jsonl` appears.

- [ ] **Step 7: Commit**

```bash
git add src/server.js test/server.test.js README.md .gitignore
git commit -m "feat: record list changes and add the /history page"
```
