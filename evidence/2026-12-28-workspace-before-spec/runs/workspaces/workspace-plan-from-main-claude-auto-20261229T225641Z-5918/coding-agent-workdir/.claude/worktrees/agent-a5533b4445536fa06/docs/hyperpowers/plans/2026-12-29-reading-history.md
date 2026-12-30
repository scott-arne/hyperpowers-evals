# Reading History Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-20-reading-history-design.md`

**Goal:** Readers can remove books, every add and remove is appended to a JSON Lines history file, and `/history` shows the signed-in reader their own entries, newest first.

**Architecture:** A new `src/history.js` owns the history file (append and read). `src/store.js` gains `removeBook` and stays unaware of history. `src/render.js` gains the Remove form, the `/history` link and `renderHistory`. `src/server.js` wires it together: routes write the list first, then record the entry.

**Tech Stack:** Node.js (v26 in this checkout), CommonJS, `node:fs` sync calls, `node:http`, `node:test` with `node:assert/strict`. No dependencies.

## Global Constraints

- No dependencies: `package.json` gains no `dependencies` or `devDependencies`.
- History file format: JSON Lines, one object per line with fields `at` (ISO 8601 UTC string from `now.toISOString()`), `reader`, `action`, `title`, `author`. Lines are only ever appended.
- `action` is exactly `"added"` or `"removed"`.
- Only `src/history.js` reads or writes the history file.
- `store.js` does not import or know about history.
- Blank lines in the history file are skipped; a non-JSON line throws (the parse error is not caught).
- History file default: `history.jsonl` in the directory of the data file; env var `HISTORY_FILE` overrides it when the server runs directly.
- Empty history text, exact: `No changes recorded yet.`
- History table columns, in order: When, Action, Title, Author. When is the `at` string as stored.
- All rendered values go through `escapeHtml`.
- The history file is not committed.
- Tests run with `npm test` (`node --test`) and use temporary directories from `fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"))`.

- **Merge-expected files:** none

## Review Focus

1. A title or author containing `"`, `&` or `<` must survive the hidden-input round trip: rendered escaped inside `value="..."`, posted back decoded, and matched by `removeBook`. Pinned by a render test in Task 3 and a server round-trip test in Task 4.
2. A remove request from a visitor who has not signed in, or with missing fields, must change nothing and record nothing. Pinned in Task 4.
3. "Newest first" means file order reversed, even when two entries share the same `at` or the clock went backwards. A sort on `at` would get these wrong. Pinned in Task 1.
4. Removing a book from one reader's list must leave another reader's identical book alone. Pinned in Task 2.
5. A reader name containing markup must be escaped in the `/history` heading. Pinned in Task 3.

## Grounding

- Module shape and naming (sync `fs`, plain functions, `module.exports = { ... }` at the bottom): `src/store.js:1-22`.
- Missing file treated as empty: `src/store.js:3-8`.
- Injectable clock as a trailing default parameter (`today = new Date()`), returning the written object: `src/store.js:14-20`.
- Writing the lists file (`JSON.stringify(lists, null, 2)` plus trailing newline): `src/store.js:18`.
- Rendering a table from rows, empty-state paragraph, `layout(title, body)`: `src/render.js:31-57`.
- Escaping: `src/render.js:1-7` (escapes `&`, `<`, `>`, `"`; not `'`, so attributes must use double quotes).
- Form POST route that redirects to `/books` with 303: `src/server.js:63-71`, using `redirect` at `src/server.js:29-32`.
- Sign-in check that sends visitors to `/login`: `src/server.js:52-55`.
- Env-var defaults when run directly: `src/server.js:78-85`.
- Error handling: none: the app catches no errors anywhere, and the spec wants the history parse error uncaught.
- Test shape, unit with temp file: `test/store.test.js:1-31`.
- Test shape, render assertions with `assert.match`: `test/render.test.js:1-25`.
- Test shape, server against a real listener with `fetch` and `redirect: "manual"`: `test/server.test.js:8-53`.
- Ignore file: none: the repository has no `.gitignore`.

---

### Task 1: History module

**Risk tier:** high — writes the append-only history file, the app's durable record of changes

**Depends on:** none

**Files:**
- Create: `src/history.js`
- Test: `test/history.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `recordEntry(file: string, { reader, action, title, author }, now: Date = new Date()) -> { at, reader, action, title, author }`: appends `JSON.stringify(entry) + "\n"` to `file` (creating it if missing) and returns the entry. Key order in the object: `at, reader, action, title, author`.
  - `historyFor(file: string, reader: string) -> Array<{ at, reader, action, title, author }>`: the reader's entries, reverse file order; `[]` when the file is missing.
  - `module.exports = { historyFor, recordEntry }`.

**Mirror:** `src/store.js:1-22`, module shape, missing-file check, trailing `now` parameter. `test/store.test.js:8-11`, `tempFile()` helper (name the file `history.jsonl`).

- [ ] **Step 1: Write the failing tests in `test/history.test.js`**

```js
test("a missing history file gives no entries", () => {
  assert.deepEqual(historyFor(tempFile(), "ana"), []);
});

test("recordEntry writes one JSON line with the time in UTC", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" },
    new Date("2026-12-20T09:30:00Z"));
  assert.equal(fs.readFileSync(file, "utf8"),
    '{"at":"2026-12-20T09:30:00.000Z","reader":"ana","action":"added","title":"Piranesi","author":"Susanna Clarke"}\n');
});

test("historyFor returns entries newest first", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-20T09:00:00Z"));
  recordEntry(file, { reader: "ana", action: "removed", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-21T09:00:00Z"));
  assert.deepEqual(historyFor(file, "ana").map((e) => e.action), ["removed", "added"]);
});

test("newest first is file order reversed, not a sort on the time", () => {
  const file = tempFile();
  const same = new Date("2026-12-20T09:00:00Z");
  recordEntry(file, { reader: "ana", action: "added", title: "A", author: "X" }, same);
  recordEntry(file, { reader: "ana", action: "added", title: "B", author: "X" }, same);
  recordEntry(file, { reader: "ana", action: "added", title: "C", author: "X" }, new Date("2026-12-19T09:00:00Z"));
  assert.deepEqual(historyFor(file, "ana").map((e) => e.title), ["C", "B", "A"]);
});

test("historyFor returns only the given reader's entries", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" });
  recordEntry(file, { reader: "ben", action: "added", title: "Gideon the Ninth", author: "Tamsyn Muir" });
  assert.deepEqual(historyFor(file, "ben").map((e) => e.title), ["Gideon the Ninth"]);
  assert.deepEqual(historyFor(file, "cy"), []);
});

test("recordEntry appends and leaves existing lines untouched", () => {
  const file = tempFile();
  const existing = '{"at":"2026-01-01T00:00:00.000Z","reader":"ben","action":"added","title":"T","author":"A"}\n\n';
  fs.writeFileSync(file, existing);
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" });
  const text = fs.readFileSync(file, "utf8");
  assert.ok(text.startsWith(existing));
  assert.equal(text.slice(existing.length).split("\n").length, 2); // one line plus trailing ""
});

test("historyFor skips blank lines", () => {
  const file = tempFile();
  fs.writeFileSync(file, '\n{"at":"x","reader":"ana","action":"added","title":"T","author":"A"}\n\n   \n');
  assert.equal(historyFor(file, "ana").length, 1);
});

test("historyFor does not hide a line that is not JSON", () => {
  const file = tempFile();
  fs.writeFileSync(file, "not json\n");
  assert.throws(() => historyFor(file, "ana"), SyntaxError);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/history.test.js`
Expected: FAIL with `Cannot find module '../src/history'`.

- [ ] **Step 3: Implement `recordEntry` and `historyFor` in `src/history.js`**

`recordEntry` uses `fs.appendFileSync`. `historyFor` splits on `"\n"`, drops lines where `line.trim() === ""`, `JSON.parse`s the rest with no try/catch, filters on `reader`, then reverses. No sorting.

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/history.test.js`
Expected: PASS, 8 tests.

- [ ] **Step 5: Commit**

```bash
git add src/history.js test/history.test.js
git commit -m "feat: add reading history module"
```

---

### Task 2: `removeBook` in the store

**Risk tier:** standard — deletes data from the lists file

**Depends on:** none

**Files:**
- Modify: `src/store.js:14-22`
- Test: `test/store.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `removeBook(file: string, reader: string, { title, author, addedAt }) -> { title, author, addedAt } | null`, exported alongside `addBook` and `booksFor`. Removes the first book on `reader`'s list whose three fields all equal (`===`) the given ones and returns it. When none matches (including a missing file, an unknown reader, or a field that is `null`), it writes nothing and returns `null`.

**Mirror:** `src/store.js:14-20`, read with `readLists`, write in the same format as `addBook`.

- [ ] **Step 1: Write the failing tests in `test/store.test.js`**

```js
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
```

Update the import line to `const { addBook, booksFor, removeBook } = require("../src/store");`.

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/store.test.js`
Expected: FAIL with `removeBook is not a function`.

- [ ] **Step 3: Implement `removeBook` in `src/store.js`**

`findIndex` on `lists[reader] ?? []`; on `-1` return `null` before any write; otherwise `splice` one element and write with the same `JSON.stringify(lists, null, 2)` plus `"\n"` as `addBook`. Factor that write into a `writeLists(file, lists)` helper used by both.

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/store.test.js`
Expected: PASS, 8 tests.

- [ ] **Step 5: Commit**

```bash
git add src/store.js test/store.test.js
git commit -m "feat: let a reader remove a book from their list"
```

---

### Task 3: Remove form, history link and history page rendering

**Risk tier:** high — puts reader-supplied values into HTML attributes, an XSS surface

**Depends on:** none

**Files:**
- Modify: `src/render.js:31-59`
- Test: `test/render.test.js`

**Interfaces:**
- Consumes: nothing (entries are plain objects with the fields from Task 1).
- Produces:
  - `renderBooks(reader, books)`: unchanged signature. Each row gains a fourth cell holding the Remove form; the header gains an empty `<th></th>` as its fourth cell; the page gains `<p><a href="/history">History</a></p>` after the add form.
  - `renderHistory(reader: string, entries: Array<{ at, action, title, author }>) -> string`, exported. Page title and `<h1>`: `${reader}’s reading history` (escaped in the `<h1>`; `layout` escapes the title). Table header `<tr><th>When</th><th>Action</th><th>Title</th><th>Author</th></tr>`, one row per entry `<tr><td>${at}</td><td>${action}</td><td>${title}</td><td>${author}</td></tr>`, in the order given. No entries: `<p>No changes recorded yet.</p>` instead of the table. Then `<p><a href="/books">Back to your list</a></p>`.
  - `module.exports = { escapeHtml, renderBooks, renderHistory, renderLogin }`.

**Mirror:** `src/render.js:31-57`, row mapping, empty-state branch, `layout` call.

The Remove form, exact markup per row (all three values through `escapeHtml`, attributes double-quoted):

```html
<td><form method="post" action="/books/remove"><input type="hidden" name="title" value="…"><input type="hidden" name="author" value="…"><input type="hidden" name="addedAt" value="…"><button type="submit">Remove</button></form></td>
```

- [ ] **Step 1: Write the failing tests in `test/render.test.js`**

```js
test("renderBooks gives each book a Remove form posting its three fields", () => {
  const html = renderBooks("ana", [{ title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }]);
  assert.match(html, /<form method="post" action="\/books\/remove">/);
  assert.match(html, /<input type="hidden" name="title" value="Middlemarch">/);
  assert.match(html, /<input type="hidden" name="author" value="George Eliot">/);
  assert.match(html, /<input type="hidden" name="addedAt" value="2026-10-14">/);
  assert.match(html, /<button type="submit">Remove<\/button>/);
});

test("renderBooks escapes the Remove form's values", () => {
  const html = renderBooks("ana", [{ title: '"Quoted" & <b>', author: "A", addedAt: "2026-01-01" }]);
  assert.match(html, /name="title" value="&quot;Quoted&quot; &amp; &lt;b&gt;"/);
});

test("renderBooks links to /history", () => {
  assert.match(renderBooks("ana", []), /<a href="\/history">/);
});

test("renderHistory lists When, Action, Title and Author in the given order", () => {
  const html = renderHistory("ana", [
    { at: "2026-12-21T09:00:00.000Z", reader: "ana", action: "removed", title: "Middlemarch", author: "George Eliot" },
    { at: "2026-12-20T09:00:00.000Z", reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" },
  ]);
  assert.match(html, /<th>When<\/th><th>Action<\/th><th>Title<\/th><th>Author<\/th>/);
  assert.match(html, /<td>2026-12-21T09:00:00.000Z<\/td><td>removed<\/td><td>Middlemarch<\/td><td>George Eliot<\/td>/);
  assert.ok(html.indexOf("<td>removed</td>") < html.indexOf("<td>added</td>"));
  assert.match(html, /<a href="\/books">/);
});

test("renderHistory says so when there are no entries", () => {
  const html = renderHistory("ana", []);
  assert.match(html, /No changes recorded yet\./);
  assert.doesNotMatch(html, /<table>/);
});

test("renderHistory escapes every value and the reader name", () => {
  const html = renderHistory("<i>ana</i>", [
    { at: "<at>", reader: "<i>ana</i>", action: "<act>", title: "<script>", author: "A & B" },
  ]);
  assert.match(html, /<h1>&lt;i&gt;ana&lt;\/i&gt;’s reading history<\/h1>/);
  assert.match(html, /<td>&lt;at&gt;<\/td><td>&lt;act&gt;<\/td><td>&lt;script&gt;<\/td><td>A &amp; B<\/td>/);
  assert.doesNotMatch(html, /<script>/);
});
```

Update the import to `const { escapeHtml, renderBooks, renderHistory } = require("../src/render");`. The four existing tests must keep passing unchanged.

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/render.test.js`
Expected: FAIL: the Remove form assertions do not match and `renderHistory is not a function`.

- [ ] **Step 3: Implement the Remove cell and link in `renderBooks`, and `renderHistory`, in `src/render.js`**

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/render.test.js`
Expected: PASS, 10 tests.

- [ ] **Step 5: Commit**

```bash
git add src/render.js test/render.test.js
git commit -m "feat: render the Remove form and the history page"
```

---

### Task 4: Routes, recording, configuration and docs

**Risk tier:** standard — multi-file integration of the three earlier tasks

**Depends on:** Task 1, Task 2, Task 3

**Files:**
- Modify: `src/server.js:1-87`
- Modify: `test/server.test.js`
- Modify: `README.md`
- Create: `.gitignore`

**Interfaces:**
- Consumes: `recordEntry`, `historyFor` from `src/history.js` (Task 1); `removeBook` from `src/store.js` (Task 2); `renderHistory` from `src/render.js` (Task 3).
- Produces:
  - `createApp(dataFile: string, historyFile: string = path.join(path.dirname(dataFile), "history.jsonl")) -> http.Server`.
  - `POST /books`: when it adds a book, calls `recordEntry(historyFile, { reader, action: "added", title, author })` after `addBook`. When title or author is missing it records nothing.
  - `POST /books/remove` (after the sign-in check): reads `title`, `author`, `addedAt` from the form without trimming, calls `removeBook`; when it returns a book, calls `recordEntry(historyFile, { reader, action: "removed", title: removed.title, author: removed.author })`. Always redirects 303 to `/books`.
  - `GET /history` (after the sign-in check): 200 with `renderHistory(reader, historyFor(historyFile, reader))`.
  - Run directly: `historyFile = process.env.HISTORY_FILE ?? path.join(path.dirname(dataFile), "history.jsonl")`.

**Mirror:** `src/server.js:63-71`, form route shape; `test/server.test.js:40-53`, server test shape.

- [ ] **Step 1: Change `withServer` and write the failing tests in `test/server.test.js`**

`withServer(fn, makeApp = (dir) => createApp(path.join(dir, "lists.json")))` now calls `fn(base, dir)`. Existing tests stay as they are. Add helpers in the test file: `post(base, pathname, cookie, fields)` (POST with `redirect: "manual"`, returns the response) and `get(base, pathname, cookie)` (returns the response). Then:

```js
test("adding then removing a book shows both entries on /history, newest first", async () => {
  await withServer(async (base, dir) => {
    const cookie = "reader=ana";
    await post(base, "/books", cookie, { title: "Piranesi", author: "Susanna Clarke" });
    const [book] = booksFor(path.join(dir, "lists.json"), "ana");
    const res = await post(base, "/books/remove", cookie, book);
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/books");
    assert.doesNotMatch(await (await get(base, "/books", cookie)).text(), /<td>Piranesi<\/td>/);
    const page = await (await get(base, "/history", cookie)).text();
    assert.match(page, /<td>removed<\/td><td>Piranesi<\/td><td>Susanna Clarke<\/td>/);
    assert.match(page, /<td>added<\/td><td>Piranesi<\/td><td>Susanna Clarke<\/td>/);
    assert.ok(page.indexOf("<td>removed</td>") < page.indexOf("<td>added</td>"));
  });
});

test("a remove that matches nothing records nothing", async () => {
  await withServer(async (base, dir) => {
    const res = await post(base, "/books/remove", "reader=ana",
      { title: "Nope", author: "Nobody", addedAt: "2026-01-01" });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/books");
    const empty = await post(base, "/books/remove", "reader=ana", {});
    assert.equal(empty.headers.get("location"), "/books");
    assert.equal(fs.existsSync(path.join(dir, "history.jsonl")), false);
  });
});

test("another reader sees none of the first reader's history", async () => {
  await withServer(async (base) => {
    await post(base, "/books", "reader=ana", { title: "Piranesi", author: "Susanna Clarke" });
    const page = await (await get(base, "/history", "reader=ben")).text();
    assert.match(page, /No changes recorded yet\./);
    assert.doesNotMatch(page, /Piranesi/);
  });
});

test("/history and removing send a visitor who has not signed in to /login", async () => {
  await withServer(async (base, dir) => {
    await post(base, "/books", "reader=ana", { title: "Piranesi", author: "Susanna Clarke" });
    const [book] = booksFor(path.join(dir, "lists.json"), "ana");
    const page = await fetch(`${base}/history`, { redirect: "manual" });
    assert.equal(page.headers.get("location"), "/login");
    const remove = await fetch(`${base}/books/remove`, { method: "POST", body: new URLSearchParams(book), redirect: "manual" });
    assert.equal(remove.headers.get("location"), "/login");
    assert.equal(booksFor(path.join(dir, "lists.json"), "ana").length, 1);
  });
});

test("a title with quotes and ampersands can be removed", async () => {
  await withServer(async (base, dir) => {
    const cookie = "reader=ana";
    await post(base, "/books", cookie, { title: '"Quoted" & <b>', author: "A & B" });
    const [book] = booksFor(path.join(dir, "lists.json"), "ana");
    await post(base, "/books/remove", cookie, book);
    assert.deepEqual(booksFor(path.join(dir, "lists.json"), "ana"), []);
  });
});

test("the history file defaults to history.jsonl beside the data file", async () => {
  await withServer(async (base, dir) => {
    await post(base, "/books", "reader=ana", { title: "Piranesi", author: "Susanna Clarke" });
    assert.equal(historyFor(path.join(dir, "history.jsonl"), "ana").length, 1);
  });
});

test("createApp writes history to the file it is given", async () => {
  const custom = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-")), "custom.jsonl");
  await withServer(async (base, dir) => {
    await post(base, "/books", "reader=ana", { title: "Piranesi", author: "Susanna Clarke" });
    assert.equal(historyFor(custom, "ana").length, 1);
    assert.equal(fs.existsSync(path.join(dir, "history.jsonl")), false);
  }, (dir) => createApp(path.join(dir, "lists.json"), custom));
});
```

Imports added: `booksFor` from `../src/store`, `historyFor` from `../src/history`.

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/server.test.js`
Expected: the three existing tests PASS; the new ones FAIL (404 on `/books/remove` and `/history`, no history file).

- [ ] **Step 3: Implement the routes, recording and `HISTORY_FILE` in `src/server.js`**

Write the list first, then record (spec decision 3). Place the new routes after the sign-in check, before the 404.

- [ ] **Step 4: Run the whole suite**

Run: `npm test`
Expected: `tests 36`, `fail 0` (history 8, store 8, render 10, server 10).

- [ ] **Step 5: Add `.gitignore` and update `README.md`**

`.gitignore` contains the single line `history.jsonl`, so the default `data/history.jsonl` (and one beside any other `DATA_FILE`) is never committed.

`README.md`: add to the first paragraph that each book has a Remove button and that `/history` lists the reader's adds and removes, newest first. Add `HISTORY_FILE` (default `history.jsonl` beside the data file) to the Run line. Add a sentence that the history is an append-only JSON Lines file owned by `src/history.js`, starts empty (books already on a list have no entry), and is not committed.

- [ ] **Step 6: Check `HISTORY_FILE` by hand**

```bash
d=$(mktemp -d); cp data/lists.json "$d/lists.json"
DATA_FILE="$d/lists.json" HISTORY_FILE="$d/h.jsonl" PORT=3999 node src/server.js & pid=$!; sleep 0.5
curl -s -o /dev/null -b reader=ana -d 'title=Piranesi&author=Susanna+Clarke' http://localhost:3999/books
kill $pid; cat "$d/h.jsonl"; ls "$d"
```

Expected: one line with `"reader":"ana","action":"added","title":"Piranesi"`, and `ls` shows `h.jsonl lists.json` with no `history.jsonl`. `git check-ignore data/history.jsonl` prints `data/history.jsonl`.

- [ ] **Step 7: Commit**

```bash
git add src/server.js test/server.test.js README.md .gitignore
git commit -m "feat: record adds and removes and show them on /history"
```
