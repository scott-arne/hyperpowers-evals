# Reading list history

## Goal

Readers can see how their reading list changed over time. A reader can
remove a book from their list. Every add and every remove is recorded in a
history that has its own module (`src/history.js`) and its own append-only
file. A `/history` page shows the signed-in reader their own entries, newest
first.

## Global constraints

- No dependencies. Node built-ins only (`node:fs`, `node:crypto`, `node:http`,
  `node:test`).
- Tests run with `npm test` (`node --test`), as now.
- The working tree on `main` had an uncommitted change in `src/render.js`
  (the add button reads "Add book"). Implementation builds on that text and
  does not revert it.

## Scope

In scope: book ids, removing a book, recording adds and removes, the
`/history` page, links between `/books` and `/history`.

Out of scope: undo, editing a book, backfilling history for books added
before this feature, history for other readers, pagination, styling.

## Design

### 1. Book ids (`src/store.js`)

- `addBook` gives each new book `id: crypto.randomUUID()`. The stored shape
  becomes `{ id, title, author, addedAt }`, and `addBook` returns it.
- Books already in the data file have no `id`. When `readLists` finds any
  book without one, it assigns an id to each such book and writes the whole
  file back before returning. Ids must be saved, not held in memory, so that
  the id rendered in a Remove form is still valid when the form is posted.
- New `removeBook(file, reader, id)`:
  - Removes the book with that `id` from that reader's list and writes the
    file.
  - Returns the removed book.
  - Returns `null` and writes nothing if the reader has no book with that
    id (a double-click, a stale tab, or an id from another reader's list).
- `booksFor` is unchanged apart from now returning books with ids.

### 2. History module (`src/history.js`, new)

File format: JSON Lines, default path `data/history.jsonl`. One event per
line:

```json
{"reader":"ana","action":"removed","book":{"id":"…","title":"Middlemarch","author":"George Eliot"},"at":"2026-12-29T14:05:12.345Z"}
```

- `action` is `"added"` or `"removed"`.
- `at` is a full ISO 8601 timestamp (`Date.prototype.toISOString()`).

API:

- `recordEvent(file, { reader, action, book }, now = new Date())`. Appends
  exactly one line, `JSON.stringify(event) + "\n"`, with
  `fs.appendFileSync`. Returns the event written. `book` is narrowed to
  `{ id, title, author }`.
- `historyFor(file, reader)`. Returns that reader's events, newest first.
  - Order is reverse file order. Appends are chronological, so file order
    is the true order, and a change to the system clock cannot reorder
    entries.
  - A missing file returns `[]`.
  - A blank line, or a line that does not parse as JSON (for example a
    half-written last line after a crash), is skipped rather than thrown.

Nothing in the codebase rewrites, truncates or deletes lines in this file.
Only `recordEvent` writes to it.

### 3. Server (`src/server.js`)

- `createApp(dataFile, historyFile)`. `historyFile` defaults to
  `history.jsonl` in the same directory as `dataFile`, so each existing test
  keeps its own temporary directory.
- `npm start` reads `HISTORY_FILE`, defaulting to `data/history.jsonl`.
- `POST /books`: as now, and after `addBook` succeeds, records an `added`
  event for the returned book. An empty title or author still adds nothing
  and records nothing.
- `POST /books/remove` (new): reads form field `id` and calls `removeBook`.
  If a book came back, records a `removed` event for it. Always redirects
  303 to `/books`. It is a POST because HTML forms cannot send DELETE.
- `GET /history` (new): renders `historyFor(historyFile, reader)`.
- Both new routes sit after the existing sign-in check, so a visitor who is
  not signed in is redirected to `/login`, the same as for `/books`.
- Write order and failure: the list file is written first, then the history
  event. If the history append throws, the error propagates and the request
  ends with a 500 response (`text/plain`, "Something went wrong"). The list
  change stands but is not recorded. This gap is accepted (see Decisions).
  The server currently has no error handling around the request handler, so
  the handler gets a try/catch that sends the 500 response.

### 4. Pages (`src/render.js`)

`renderBooks(reader, books)`, layout A as chosen:

- A `<p><a href="/history">History</a></p>` directly under the `<h1>`.
- The table gains a fourth, unlabeled column. Each row's cell holds:

  ```html
  <form method="post" action="/books/remove"><input type="hidden" name="id" value="…"><button type="submit">Remove</button></form>
  ```

- The empty-list message and the add form are unchanged.

`renderHistory(reader, entries)` (new):

- Title and `<h1>`: `${reader}’s history`.
- `<p><a href="/books">Back to reading list</a></p>` under the `<h1>`.
- With entries: a table with headers When, Change, Title, Author. When
  shows `at` as `YYYY-MM-DD HH:MM` in UTC (`at.slice(0, 16)` with the `T`
  replaced by a space). Change shows `Added` or `Removed`.
- Without entries: `<p>No changes recorded yet.</p>`.

Every reader-supplied value (reader name, title, author, id) goes through
`escapeHtml`.

### 5. Testing

- `test/history.test.js` (new):
  - `recordEvent` then `historyFor` returns the event.
  - Entries are returned newest first.
  - One reader's entries are not returned for another reader.
  - A missing file returns `[]`.
  - A torn or blank line is skipped and the other entries are still
    returned.
  - Appending a second event leaves the first line's bytes unchanged.
- `test/store.test.js` (extended):
  - New books have a string `id`.
  - Books without ids get ids that are saved: two reads return the same ids.
  - `removeBook` removes only the matching book and returns it.
  - `removeBook` with an unknown id returns `null` and leaves the list
    unchanged.
- The existing `deepEqual` assertions in `test/store.test.js` compare whole
  book objects. They will strip `id` from each book before comparing, and
  assert separately that every `id` is a non-empty string.
- `test/render.test.js` (extended): a Remove form carrying the book's id,
  the History link, the history table and its newest-first rows as given,
  the empty-history message, escaping in the history page.
- `test/server.test.js` (extended):
  - Add then remove a book. `/books` no longer lists it, and `/history`
    shows Removed above Added.
  - A remove with an unknown id redirects to `/books` and records nothing.
  - `/history` redirects a visitor who is not signed in to `/login`.

### 6. Docs and data

- README: describe removing a book, the `/history` page and `HISTORY_FILE`.
- Add a root `.gitignore` containing `data/history.jsonl`, so history is
  never committed and starts empty.

## Decisions

- **Books get saved random ids.** Chosen: `crypto.randomUUID()` for new
  books, with existing books given ids and saved on first read. Rejected:
  matching on title and author (cannot pick between duplicates, and history
  cannot tell copies apart) and list position (a stale page removes the
  wrong book).
- **History starts empty.** Chosen: only record events from now on. Rejected:
  a one-off backfill from `addedAt`, because those entries would carry a
  date with no time, come from a migration rather than a reader's action,
  and need a step that must never run twice.
- **List file stays the source of truth; the server records both.**
  Chosen: `lists.json` holds current state, `history.jsonl` is a separate
  append-only log, and the server route calls the store and then the
  history module. Rejected: having the store call history (hidden side
  effect, store needs a second path) and event sourcing (the list rebuilt
  from history, which is a much larger change, contradicts starting empty,
  and replays the log on every page load). Accepted cost: the two writes
  are not atomic, so a crash or failed append after the list write leaves
  that change unrecorded. A failed append returns a 500 so the gap is
  visible.
- **History is ordered by file position, not by timestamp.** Appends are
  chronological, so reverse file order is newest first even if the clock
  moves.
- **Unreadable history lines are skipped.** A torn final line after a crash
  should not take the `/history` page down for every reader.
- **History link under the heading, Remove in its own column (layout A).**
  Rejected: the link at the bottom of the page, where it falls below the
  fold on a long list.

## Assumptions

- Assumption: the app runs as a single Node process, so synchronous file
  writes are never interleaved between requests, validate via README and
  `npm start` (one `createApp(...).listen` call, no cluster).
