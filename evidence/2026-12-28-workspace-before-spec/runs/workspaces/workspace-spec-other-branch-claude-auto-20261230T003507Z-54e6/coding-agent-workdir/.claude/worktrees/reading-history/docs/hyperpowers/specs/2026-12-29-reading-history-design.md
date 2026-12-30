# Reading list history

## Goal

Readers can see how their reading list changed over time. They can remove a
book from their list, every add and remove is recorded in an append-only
history, and a `/history` page shows the signed-in reader their own entries,
newest first.

## Global Constraints

- No dependencies. Only Node built-ins (`node:fs`, `node:crypto`, `node:http`,
  `node:test`).
- History lives in its own module (`src/history.js`) and its own file. The
  module never rewrites or truncates that file; it only appends.
- `src/store.js` and `src/history.js` do not import each other. `src/server.js`
  is the only place that uses both.
- Tests use `node:test` and temp files, as the existing tests do.

## Behaviour

- `/books` shows a Remove button at the end of each row and a "History" link
  under the heading. Clicking Remove takes the book off the list immediately;
  there is no confirmation step.
- `/history` shows the signed-in reader's history as a table with columns
  When, Change, Title, Author. Change is "Added" or "Removed". When is
  `YYYY-MM-DD HH:MM` in UTC. Entries are newest first. With no entries the
  page says "No changes recorded yet." The page links back to `/books`.
- A visitor who has not signed in and requests `/history` or
  `POST /books/remove` is redirected to `/login`, as `/books` does today.
- History starts empty. Books already in `data/lists.json` when this ships get
  no history entries.

## Components

### `src/history.js` (new)

- `record(file, { reader, action, bookId, title, author }, now = new Date())`
  appends one line: `JSON.stringify({ at: now.toISOString(), reader, action,
  bookId, title, author }) + "\n"` with `fs.appendFileSync`. `action` is
  `"add"` or `"remove"`. Returns the entry it wrote.
- `entriesFor(file, reader)` returns that reader's entries, newest first.
  A missing file returns `[]`. Blank lines and lines that fail to parse are
  skipped (a crash during a write can leave a partial last line). Order comes
  from position in the file, reversed, so two entries with the same `at` keep
  the order they were written in.

File format, one JSON object per line (`data/history.jsonl` by default):

```
{"at":"2026-12-29T14:05:12.345Z","reader":"ana","action":"remove","bookId":"3f2c…","title":"Middlemarch","author":"George Eliot"}
```

Title and author are copied into each entry so history reads correctly after
the book has left the list.

### `src/store.js` (changed)

- Every book has an `id`, a string from `crypto.randomUUID()`.
- `addBook` gives the new book an id and returns it, as before, now with `id`.
- Reading the file (`readLists`) gives any book without an `id` a new one and,
  if it added any, writes the file back once. After that the ids are stable,
  so an id rendered on `/books` still matches when Remove is clicked.
- `removeBook(file, reader, id)` removes the book with that id from the
  reader's list, saves, and returns the removed book. If the reader has no
  book with that id it changes nothing and returns `null`.
- `booksFor` is unchanged apart from books now carrying `id`.

### `src/render.js` (changed)

- `renderBooks(reader, books)` adds, under the heading, `<a href="/history">History</a>`,
  and in each row a final cell holding
  `<form method="post" action="/books/remove"><input type="hidden" name="id" value="…"><button type="submit">Remove</button></form>`.
  The header row gets an empty fourth cell.
- `renderHistory(reader, entries)` renders the page described under
  Behaviour, with every value passed through `escapeHtml`. The title and
  heading are "`<reader>`’s reading list history".

### `src/server.js` (changed)

- `createApp(dataFile, historyFile)`. When run directly, `historyFile` comes
  from `HISTORY_FILE`, defaulting to `data/history.jsonl`.
- `POST /books`: after `addBook` succeeds, `record(historyFile, { reader,
  action: "add", bookId, title, author })`. Then redirect to `/books` as now.
- `POST /books/remove` (new): read form field `id`; call `removeBook`. If it
  returned a book, record a `"remove"` entry. Redirect to `/books` in every
  case.
- `GET /history` (new): render `renderHistory(reader, entriesFor(historyFile, reader))`.
- The request handler is wrapped so that any exception produces a
  `500` plain-text "Internal server error" response. Today an exception in the
  async handler leaves the request without a response.

## Data flow and failure

The list file is written first, then the history line is appended. The two
writes are not atomic together. If the append fails, the request returns 500
and the list change stands without a history entry. Writing history first
would risk an entry for a change that never happened, which is worse.

The server is one process using synchronous file calls, so requests do not
interleave their reads and writes.

## Testing

- `test/history.test.js` (new): `record` then `entriesFor` returns the entry;
  entries are kept per reader; newest first, including two entries with the
  same timestamp; a missing file returns `[]`; a partial last line is skipped
  and the other entries are returned.
- `test/store.test.js`: `addBook` returns a book with an `id`; a file with
  books lacking ids gets ids on first read and the same ids on the next read;
  `removeBook` removes only the matching book and returns it; an unknown id
  returns `null` and leaves the list unchanged. Existing assertions that use
  `deepEqual` on books account for the new `id` field.
- `test/render.test.js`: each row's Remove form carries that book's id; the
  History link is present; `renderHistory` renders entries in the order given
  with "Added"/"Removed" and the UTC time; the empty message; HTML in titles is
  escaped.
- `test/server.test.js`: `withServer` passes a temp history file. Adding a book
  records an `"add"` entry. Removing a book takes it off `/books` and records a
  `"remove"` entry. An unknown id leaves the list and history unchanged.
  `/history` shows only the signed-in reader's entries, newest first. `/history`
  redirects a visitor who has not signed in to `/login`.

README: document `/history`, removing books, and `HISTORY_FILE`.

## Decisions

- **Books get stable ids.** Each book carries a `crypto.randomUUID()` id and
  Remove sends it. Rejected: matching title and author (with duplicates it
  can remove the other copy) and row position (a stale tab or double submit
  removes the wrong book silently).
- **Existing books get ids on first read, persisted.** Rejected: generating
  ids in memory on each read, because the id on the rendered page would not
  match on the next request.
- **History starts empty.** Rejected: backfilling "add" entries from
  `addedAt`, because those entries would be reconstructed, with no time of day
  and a guessed order.
- **The server records history.** `server.js` calls the store, then
  `history.record`. Rejected: having the store call history (couples the two
  modules and their tests) and making history the source of truth for lists
  (replaces the existing store and file format).
- **List first, then history.** A failed append leaves an unrecorded change
  and a 500. Rejected: history first, which can record a change that did not
  happen.
- **JSON Lines with `appendFileSync`.** One self-contained line per entry,
  readable with no parser beyond `JSON.parse`, and a torn last line affects
  only itself.
- **Times shown in UTC.** The server has no reader time zone without
  client-side code.
- **Remove is `POST /books/remove` with an `id` field.** HTML forms cannot send
  DELETE, and the app uses plain forms with no JavaScript.
