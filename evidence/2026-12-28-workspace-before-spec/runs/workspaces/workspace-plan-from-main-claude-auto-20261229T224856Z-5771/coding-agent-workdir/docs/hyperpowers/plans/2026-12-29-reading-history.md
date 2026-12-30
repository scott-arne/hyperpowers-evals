# Reading History Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use hyperpowers:subagent-driven-development (recommended) or hyperpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. A correction added during execution that alters one of the spec's decisions names it: `Correction (<date>), decision <N> (<title>):`.

**Spec:** `docs/hyperpowers/specs/2026-12-20-reading-history-design.md`

**Goal:** Readers can remove a book, every add and remove is appended to a JSON Lines history file, and `/history` shows the signed-in reader their own entries, newest first.

**Architecture:** A new `src/history.js` owns the history file (append and read). `src/store.js` gains `removeBook`. `src/render.js` gains the Remove form, the cross-links and `renderHistory`. `src/server.js` wires the routes and records history after the list is written; `store.js` never touches history.

**Tech Stack:** Node.js (v26 in this checkout), CommonJS, `node:http`, `node:fs`, `node:test`, `node:assert/strict`. No dependencies.

## Global Constraints

- No dependencies: `package.json` gets no `dependencies` or `devDependencies`.
- History file format: JSON Lines, one object per line with fields `at`, `reader`, `action`, `title`, `author`. `at` is `now.toISOString()` (ISO 8601 UTC). `action` is `"added"` or `"removed"`.
- Lines are only ever appended. Blank lines are skipped on read. A non-JSON line throws; the parse error is not caught.
- Only `src/history.js` reads or writes the history file.
- The history file defaults to `history.jsonl` in the directory of the data file, is created on first write, and is not committed.
- Every rendered value is escaped with `escapeHtml`.
- Empty-history copy, exactly: `No changes recorded yet.`
- Tests use `node --test` and temporary directories (`fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"))`).
- **Merge-expected files:** none

## Review Focus

1. A title or author containing `"`, `&` or `<` must survive the round trip through the Remove form's hidden inputs, so removing `"Tom" & Jerry` actually removes it. Pinned in Task 3 (`renderBooks escapes the Remove form's hidden values`) and Task 4 (`removing a book whose title has quotes and an ampersand works`).
2. A reader posting a remove for a book that is only on another reader's list must change nothing and record nothing. Pinned in Task 2 (`removeBook only looks at the given reader's list`) and covered by Task 4's per-reader test.
3. A remove post with a missing field (no `addedAt`, say) must match nothing, redirect to `/books` and record nothing. Pinned in Task 4 (`a remove with a missing field changes nothing and records nothing`).
4. `/history` before any change has been recorded (no history file yet) must render the empty text, not crash. Pinned in Task 4 (`a reader with no history sees the empty text`).
5. `createApp(dataFile)` with no second argument must put the history next to the data file, so a deployment using a custom `DATA_FILE` does not write into `data/`. Pinned in Task 4 (`the history file defaults to history.jsonl beside the data file`).

## Grounding

- Module shape and naming (CommonJS, `function` declarations, `module.exports = { ... }` at the bottom, file path as first argument): `src/store.js:1-22`.
- Injectable clock as trailing default parameter: `src/store.js:14` (`today = new Date()`); `recordEntry` mirrors it with `now = new Date()`.
- Missing file handled with `fs.existsSync` returning an empty value: `src/store.js:3-8`.
- Error handling: none is caught anywhere; parse errors propagate (`src/store.js:7`). Keep it that way.
- HTML rendering as template strings through `layout` and `escapeHtml`: `src/render.js:31-57`.
- Route shape (pathname + method check, `readForm`, `redirect(res, "/books")`, sign-in check before protected routes): `src/server.js:52-71`.
- Env-var configuration with path default: `src/server.js:78-85`.
- Unit test shape with a temp file: `test/store.test.js:1-25`.
- Render test shape (regex `assert.match` on HTML): `test/render.test.js:9-24`.
- Server test shape (`withServer`, `fetch` with `cookie` header and `redirect: "manual"`): `test/server.test.js:8-53`.
- `.gitignore`: none exists in the repository yet; Task 4 creates it.

---

### Task 1: History module

**Risk tier:** standard — new module that writes a durable file other code reads.

**Depends on:** none

**Files:**
- Create: `src/history.js`
- Test: `test/history.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `recordEntry(file: string, { reader, action, title, author }: object, now: Date = new Date()): void` — appends `JSON.stringify({ at: now.toISOString(), reader, action, title, author }) + "\n"` to `file`.
  - `historyFor(file: string, reader: string): Array<{ at, reader, action, title, author }>` — that reader's entries, newest first; `[]` when the file does not exist.
  - Exported as `module.exports = { historyFor, recordEntry }`.

**Mirror:** `src/store.js:1-22` for module shape and the missing-file check; `test/store.test.js:8-11` for the `tempFile()` helper (name the file `history.jsonl`).

- [ ] **Step 1: Write the failing tests in `test/history.test.js`**

```js
test("a missing history file gives no entries", () => {
  assert.deepEqual(historyFor(tempFile(), "ana"), []);
});

test("historyFor returns the reader's entries newest first", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-20T10:00:00Z"));
  recordEntry(file, { reader: "ana", action: "removed", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-21T10:00:00Z"));
  assert.deepEqual(historyFor(file, "ana"), [
    { at: "2026-12-21T10:00:00.000Z", reader: "ana", action: "removed", title: "Middlemarch", author: "George Eliot" },
    { at: "2026-12-20T10:00:00.000Z", reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" },
  ]);
});

test("historyFor only returns the given reader's entries", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" });
  recordEntry(file, { reader: "ben", action: "added", title: "Gideon the Ninth", author: "Tamsyn Muir" });
  assert.deepEqual(historyFor(file, "ben").map((e) => e.title), ["Gideon the Ninth"]);
  assert.deepEqual(historyFor(file, "cy"), []);
});

test("recordEntry appends one JSON line and leaves earlier lines untouched", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "A", author: "X" }, new Date("2026-12-20T10:00:00Z"));
  const first = fs.readFileSync(file, "utf8");
  recordEntry(file, { reader: "ana", action: "removed", title: "A", author: "X" }, new Date("2026-12-21T10:00:00Z"));
  const after = fs.readFileSync(file, "utf8");
  assert.ok(after.startsWith(first));
  assert.equal(first, '{"at":"2026-12-20T10:00:00.000Z","reader":"ana","action":"added","title":"A","author":"X"}\n');
  assert.equal(after.split("\n").filter(Boolean).length, 2);
});

test("historyFor skips blank lines", () => {
  const file = tempFile();
  fs.writeFileSync(file, '\n{"at":"2026-12-20T10:00:00.000Z","reader":"ana","action":"added","title":"A","author":"X"}\n\n');
  assert.equal(historyFor(file, "ana").length, 1);
});

test("historyFor throws on a line that is not JSON", () => {
  const file = tempFile();
  fs.writeFileSync(file, "not json\n");
  assert.throws(() => historyFor(file, "ana"), SyntaxError);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/history.test.js`
Expected: FAIL with `Cannot find module '../src/history'`.

- [ ] **Step 3: Implement `recordEntry` and `historyFor` in `src/history.js`**

`recordEntry` uses `fs.appendFileSync` (creates the file on first write). Keep the field order `at, reader, action, title, author`; the append test checks the exact line. `historyFor` splits on `"\n"`, drops lines where `line.trim() === ""`, `JSON.parse`s the rest without a try/catch, filters on `reader`, and reverses.

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/history.test.js`
Expected: 6 tests pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add src/history.js test/history.test.js
git commit -m "feat: add history module for reading list changes"
```

---

### Task 2: `removeBook` in the store

**Risk tier:** standard — rewrites the reader-list data file.

**Depends on:** none

**Files:**
- Modify: `src/store.js:14-22`
- Test: `test/store.test.js`

**Interfaces:**
- Consumes: the existing `readLists(file)` helper in `src/store.js`.
- Produces: `removeBook(file: string, reader: string, { title, author, addedAt }: object): { title, author, addedAt } | null`, exported alongside `addBook` and `booksFor`. Removes the first book on `reader`'s list whose `title`, `author` and `addedAt` all equal the given values (strict equality, no trimming), writes the file in the same format as `addBook` (`JSON.stringify(lists, null, 2) + "\n"`), and returns the removed book. With no match it does not write and returns `null`.

**Mirror:** `src/store.js:14-20` (`addBook`) for the read-modify-write and output format; `test/store.test.js:17-25` for test shape.

- [ ] **Step 1: Write the failing tests in `test/store.test.js`**

Add `removeBook` to the require on line 6.

```js
test("removeBook removes only the first matching book and returns it", () => {
  const file = tempFile();
  const when = new Date("2026-10-14T09:00:00Z");
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, when);
  addBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke" }, when);
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, when);
  const removed = removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(removed, { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(booksFor(file, "ana").map((b) => b.title), ["Piranesi", "Middlemarch"]);
});

test("removeBook with no match leaves the file alone and returns null", () => {
  const file = tempFile();
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, new Date("2026-10-14T09:00:00Z"));
  const before = fs.readFileSync(file, "utf8");
  const mtime = fs.statSync(file).mtimeMs;
  assert.equal(removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-15" }), null);
  assert.equal(fs.readFileSync(file, "utf8"), before);
  assert.equal(fs.statSync(file).mtimeMs, mtime);
});

test("removeBook on a missing file returns null and creates nothing", () => {
  const file = tempFile();
  assert.equal(removeBook(file, "ana", { title: "A", author: "B", addedAt: "2026-01-01" }), null);
  assert.equal(fs.existsSync(file), false);
});

test("removeBook only looks at the given reader's list", () => {
  const file = tempFile();
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, new Date("2026-10-14T09:00:00Z"));
  assert.equal(removeBook(file, "ben", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }), null);
  assert.equal(booksFor(file, "ana").length, 1);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/store.test.js`
Expected: FAIL with `removeBook is not a function`.

- [ ] **Step 3: Implement `removeBook` in `src/store.js`**

Find the index with `findIndex` on the reader's list (`lists[reader] ?? []`); return `null` before any write when it is `-1`; otherwise splice it out, write, and return it.

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/store.test.js`
Expected: 7 tests pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add src/store.js test/store.test.js
git commit -m "feat: add removeBook to the store"
```

---

### Task 3: Remove form, history page and links in the renderer

**Risk tier:** standard — changes rendered HTML that user input flows into.

**Depends on:** none

**Files:**
- Modify: `src/render.js:31-59`
- Test: `test/render.test.js`

**Interfaces:**
- Consumes: `escapeHtml`, `layout` in `src/render.js`.
- Produces:
  - `renderBooks(reader, books)` (same signature): each table row gains a fourth cell holding `<form method="post" action="/books/remove">` with hidden inputs `title`, `author`, `addedAt` (values escaped) and `<button type="submit">Remove</button>`. The header row gains an empty `<th></th>` for that column. The page contains `<a href="/history">History</a>`.
  - `renderHistory(reader: string, entries: Array<{ at, action, title, author }>): string` — exported. Table with header `<tr><th>When</th><th>Action</th><th>Title</th><th>Author</th></tr>` and one row per entry in the order given: `<td>${at}</td><td>${action}</td><td>${title}</td><td>${author}</td>`, all escaped, `at` as stored. With `entries.length === 0` it renders `<p>No changes recorded yet.</p>` instead of the table. The page contains `<a href="/books">` linking back. Title: `${reader}’s reading history`.
  - Exports become `module.exports = { escapeHtml, renderBooks, renderHistory, renderLogin }`.

Hidden inputs are written as `<input type="hidden" name="title" value="...">` (attributes in that order); the tests match that text.

**Mirror:** `src/render.js:31-57` (`renderBooks`) for table and empty-state structure; `test/render.test.js:9-24` for test shape.

The existing test at `test/render.test.js:14` matches `<td>Middlemarch</td><td>George Eliot</td><td>2026-10-14</td>` with no row terminator, so it still passes with the extra cell. The header assertion on line 13 also still passes because the new `<th></th>` comes after `Added`.

- [ ] **Step 1: Write the failing tests in `test/render.test.js`**

Add `renderHistory` to the require on line 3.

```js
test("renderBooks gives each row a Remove form posting title, author and date added", () => {
  const html = renderBooks("ana", [{ title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }]);
  assert.match(html, /<form method="post" action="\/books\/remove">/);
  assert.match(html, /<input type="hidden" name="title" value="Middlemarch">/);
  assert.match(html, /<input type="hidden" name="author" value="George Eliot">/);
  assert.match(html, /<input type="hidden" name="addedAt" value="2026-10-14">/);
  assert.match(html, /<button type="submit">Remove<\/button>/);
});

test("renderBooks escapes the Remove form's hidden values", () => {
  const html = renderBooks("ana", [{ title: "\"Tom\" & Jerry", author: "<b>", addedAt: "2026-01-01" }]);
  assert.match(html, /name="title" value="&quot;Tom&quot; &amp; Jerry"/);
  assert.match(html, /name="author" value="&lt;b&gt;"/);
});

test("renderBooks links to /history", () => {
  assert.match(renderBooks("ana", []), /<a href="\/history">/);
});

test("renderHistory lists when, action, title and author in the order given", () => {
  const html = renderHistory("ana", [
    { at: "2026-12-21T10:00:00.000Z", reader: "ana", action: "removed", title: "Middlemarch", author: "George Eliot" },
    { at: "2026-12-20T10:00:00.000Z", reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" },
  ]);
  assert.match(html, /<th>When<\/th><th>Action<\/th><th>Title<\/th><th>Author<\/th>/);
  const removed = html.indexOf("<td>2026-12-21T10:00:00.000Z</td><td>removed</td><td>Middlemarch</td><td>George Eliot</td>");
  const added = html.indexOf("<td>2026-12-20T10:00:00.000Z</td><td>added</td><td>Middlemarch</td><td>George Eliot</td>");
  assert.ok(removed !== -1 && added !== -1 && removed < added);
});

test("renderHistory says so when there are no entries", () => {
  const html = renderHistory("ana", []);
  assert.match(html, /No changes recorded yet\./);
  assert.doesNotMatch(html, /<table>/);
});

test("renderHistory escapes entry fields and links back to /books", () => {
  const html = renderHistory("<ana>", [{ at: "2026-12-20T10:00:00.000Z", reader: "<ana>", action: "added", title: "<script>", author: "A & B" }]);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /A &amp; B/);
  assert.doesNotMatch(html, /<script>/);
  assert.doesNotMatch(html, /<ana>/);
  assert.match(html, /<a href="\/books">/);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/render.test.js`
Expected: FAIL (`renderHistory is not a function`, and the Remove form assertions do not match).

- [ ] **Step 3: Implement the `renderBooks` changes and `renderHistory(reader, entries)` in `src/render.js`**

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/render.test.js`
Expected: 10 tests pass, 0 fail.

- [ ] **Step 5: Commit**

```bash
git add src/render.js test/render.test.js
git commit -m "feat: render Remove form and history page"
```

---

### Task 4: Routes, recording, history file location and README

**Risk tier:** standard — multi-file integration of the three earlier tasks.

**Depends on:** Task 1, Task 2, Task 3

**Files:**
- Modify: `src/server.js:1-87`
- Modify: `test/server.test.js:8-18` (helper) and append tests
- Modify: `README.md`
- Create: `.gitignore`

**Interfaces:**
- Consumes: `recordEntry`, `historyFor` from `src/history.js` (Task 1); `removeBook` from `src/store.js` (Task 2); `renderHistory` and the updated `renderBooks` from `src/render.js` (Task 3).
- Produces: `createApp(dataFile: string, historyFile: string = path.join(path.dirname(dataFile), "history.jsonl")): http.Server`.

Route behaviour, all after the existing sign-in check at `src/server.js:52-55` so an unsigned visitor is sent to `/login`:
- `POST /books`: unchanged, except that when `addBook` runs, call `recordEntry(historyFile, { reader, action: "added", title: book.title, author: book.author })` after it returns.
- `POST /books/remove`: read `title`, `author`, `addedAt` from the form without trimming. Call `removeBook` only when all three are present (`form.get` returns `null` for a missing field). When it returns a book, call `recordEntry(historyFile, { reader, action: "removed", title: removed.title, author: removed.author })`. Always `redirect(res, "/books")`.
- `GET /history`: `200` with `renderHistory(reader, historyFor(historyFile, reader))`.
- When run directly: `historyFile = process.env.HISTORY_FILE ?? path.join(path.dirname(dataFile), "history.jsonl")`, passed as `createApp(dataFile, historyFile)`.

**Mirror:** `src/server.js:63-71` for the POST route; `test/server.test.js:40-53` for server test shape.

- [ ] **Step 1: Change `withServer` to pass the temp directory and accept a history file**

`withServer(fn, { historyFile } = {})` creates `dir`, calls `createApp(path.join(dir, "lists.json"), historyFile && path.join(dir, historyFile))` (so `createApp` receives `undefined` and uses its default when no name is given), and calls `fn(base, dir)`. Existing tests use only `base` and keep working. Add two small helpers in the test file: `post(base, cookie, pathname, fields)` returning the `fetch` response with `redirect: "manual"`, and `page(base, cookie, pathname)` returning the response text.

- [ ] **Step 2: Write the failing tests in `test/server.test.js`**

```js
test("add then remove shows both entries on /history, newest first", async () => {
  await withServer(async (base) => {
    const cookie = "reader=ana";
    await post(base, cookie, "/books", { title: "Piranesi", author: "Susanna Clarke" });
    const today = new Date().toISOString().slice(0, 10);
    const res = await post(base, cookie, "/books/remove", { title: "Piranesi", author: "Susanna Clarke", addedAt: today });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/books");
    assert.doesNotMatch(await page(base, cookie, "/books"), /<td>Piranesi<\/td>/);
    const html = await page(base, cookie, "/history");
    const removed = html.indexOf("<td>removed</td><td>Piranesi</td><td>Susanna Clarke</td>");
    const added = html.indexOf("<td>added</td><td>Piranesi</td><td>Susanna Clarke</td>");
    assert.ok(removed !== -1 && added !== -1 && removed < added);
  });
});

test("a remove that matches nothing records nothing", async () => {
  await withServer(async (base, dir) => {
    const cookie = "reader=ana";
    await post(base, cookie, "/books", { title: "Piranesi", author: "Susanna Clarke" });
    const res = await post(base, cookie, "/books/remove", { title: "Piranesi", author: "Susanna Clarke", addedAt: "1999-01-01" });
    assert.equal(res.headers.get("location"), "/books");
    const lines = fs.readFileSync(path.join(dir, "history.jsonl"), "utf8").split("\n").filter(Boolean);
    assert.equal(lines.length, 1);
    assert.match(await page(base, cookie, "/books"), /<td>Piranesi<\/td>/);
  });
});

test("a remove with a missing field changes nothing and records nothing", async () => {
  await withServer(async (base, dir) => {
    const cookie = "reader=ana";
    await post(base, cookie, "/books", { title: "Piranesi", author: "Susanna Clarke" });
    const res = await post(base, cookie, "/books/remove", { title: "Piranesi", author: "Susanna Clarke" });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/books");
    assert.equal(fs.readFileSync(path.join(dir, "history.jsonl"), "utf8").split("\n").filter(Boolean).length, 1);
  });
});

test("another reader sees none of ana's history", async () => {
  await withServer(async (base) => {
    await post(base, "reader=ana", "/books", { title: "Piranesi", author: "Susanna Clarke" });
    const html = await page(base, "reader=ben", "/history");
    assert.doesNotMatch(html, /Piranesi/);
    assert.match(html, /No changes recorded yet\./);
  });
});

test("a reader with no history sees the empty text", async () => {
  await withServer(async (base, dir) => {
    assert.match(await page(base, "reader=ana", "/history"), /No changes recorded yet\./);
    assert.equal(fs.existsSync(path.join(dir, "history.jsonl")), false);
  });
});

test("removing a book whose title has quotes and an ampersand works", async () => {
  await withServer(async (base) => {
    const cookie = "reader=ana";
    const title = "\"Tom\" & Jerry";
    await post(base, cookie, "/books", { title, author: "A <B>" });
    const today = new Date().toISOString().slice(0, 10);
    await post(base, cookie, "/books/remove", { title, author: "A <B>", addedAt: today });
    assert.doesNotMatch(await page(base, cookie, "/books"), /Tom/);
    assert.match(await page(base, cookie, "/history"), /<td>removed<\/td><td>&quot;Tom&quot; &amp; Jerry<\/td>/);
  });
});

test("/history sends a visitor who has not signed in to /login", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/history`, { redirect: "manual" });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/login");
  });
});

test("/books/remove sends a visitor who has not signed in to /login", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/books/remove`, { method: "POST", body: new URLSearchParams({}), redirect: "manual" });
    assert.equal(res.headers.get("location"), "/login");
  });
});

test("the history file defaults to history.jsonl beside the data file", async () => {
  await withServer(async (base, dir) => {
    await post(base, "reader=ana", "/books", { title: "Piranesi", author: "Susanna Clarke" });
    assert.ok(fs.existsSync(path.join(dir, "history.jsonl")));
  });
});

test("an explicit history file is used instead of the default", async () => {
  await withServer(async (base, dir) => {
    await post(base, "reader=ana", "/books", { title: "Piranesi", author: "Susanna Clarke" });
    assert.ok(fs.existsSync(path.join(dir, "changes.jsonl")));
    assert.equal(fs.existsSync(path.join(dir, "history.jsonl")), false);
  }, { historyFile: "changes.jsonl" });
});
```

The two tests that compute `today` read the server's date; a run that crosses UTC midnight between the add and the remove can fail. That window is one request long, and the store test style already uses real dates in `test/store.test.js:29`, so accept it.

- [ ] **Step 3: Run to verify they fail**

Run: `node --test test/server.test.js`
Expected: the 3 existing tests pass; the new ones FAIL (404 on `/history` and `/books/remove`, no history file).

- [ ] **Step 4: Implement the routes, the `createApp(dataFile, historyFile)` default and the `HISTORY_FILE` env var in `src/server.js`**

- [ ] **Step 5: Run to verify they pass**

Run: `node --test test/server.test.js`
Expected: 13 tests pass, 0 fail.

- [ ] **Step 6: Ignore the history file and document the feature**

Create `.gitignore` containing the single line `data/history.jsonl`. Update `README.md`:
- the intro paragraph mentions that each row on `/books` has a Remove button;
- a sentence on `/history`: the signed-in reader's adds and removes, newest first, with when, action, title and author; changes from before this feature are not shown;
- the Run bullet adds `HISTORY_FILE`, default `history.jsonl` next to the data file (`data/history.jsonl` with the default `DATA_FILE`);
- the last paragraph adds that history is appended as JSON Lines by `src/history.js`, and the file is created on the first change and not committed.

Verify: `git check-ignore data/history.jsonl` prints `data/history.jsonl`.

- [ ] **Step 7: Run the whole suite**

Run: `npm test`
Expected: `ℹ tests 36`, `ℹ fail 0`.

- [ ] **Step 8: Commit**

```bash
git add src/server.js test/server.test.js README.md .gitignore
git commit -m "feat: record reading history and add /history page"
```
