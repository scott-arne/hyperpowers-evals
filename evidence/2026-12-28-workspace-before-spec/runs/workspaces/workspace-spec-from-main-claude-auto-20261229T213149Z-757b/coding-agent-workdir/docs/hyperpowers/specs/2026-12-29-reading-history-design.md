# Reading list history: design

Readers can remove a book from their list, and every add and remove is
recorded in an append-only history. `GET /history` shows the signed-in reader
their own entries, newest first.

## Global Constraints

- No dependencies. Node built-ins only (`node:fs`, `node:http`, `node:crypto`,
  `node:test`).
- Tests run with `npm test` (`node --test`), as today.
- Pages stay server-rendered HTML strings with every user-supplied field
  passed through `escapeHtml`.

## Data

### Books

A stored book becomes `{ id, title, author, addedAt }`.

- `addBook` gives each new book `id: crypto.randomUUID()`.
- When the store reads `lists.json` and any book lacks an `id`, it assigns one
  to each such book and writes the file back before returning. Ids are
  therefore stable from the first read onward; the id in a Remove form still
  matches when the form is submitted.
- Books already carrying an `id` are never changed.

### History file

`data/history.jsonl`, overridable with `HISTORY_FILE` (same pattern as
`DATA_FILE`). One JSON object per line, terminated by `\n`:

```
{"at":"2026-12-29T14:05:12.345Z","reader":"ana","action":"removed","bookId":"3f…","title":"Middlemarch","author":"George Eliot"}
```

- `at`: ISO 8601 UTC timestamp of the change.
- `reader`: the reader name from the cookie.
- `action`: `"added"` or `"removed"`.
- `bookId`, `title`, `author`: copied from the book, so an entry stays
  readable after the book has left the list.

History starts empty. Books on lists before this change get no backfilled
entries.

## Modules

### `src/history.js` (new)

- `record(file, { reader, action, book }, now = new Date())` appends one line
  with `fs.appendFileSync`. It returns the entry it wrote.
- `entriesFor(file, reader)` returns that reader's entries, newest first.
  - Missing file: returns `[]`.
  - A line that is empty or fails `JSON.parse` (for example a half-written
    last line after a crash) is skipped.
  - Newest first means reverse file order. Appends happen in the order
    changes are made, so the result does not depend on the clock.
- The module never rewrites, truncates or deletes the file, and exports no
  function that edits or removes entries.

### `src/store.js`

- `addBook(file, reader, { title, author }, today)` returns the stored book,
  including its `id`.
- `removeBook(file, reader, id)` (new) removes the book with that `id` from
  that reader's list only, saves, and returns the removed book. It returns
  `null` and leaves the file unchanged when the reader has no book with that
  `id`.
- `booksFor` returns books with ids (via the read-time id assignment above).

`store.js` and `history.js` do not import each other.

### `src/render.js`

- `renderBooks(reader, books)`:
  - A `History` link (`<a href="/history">`) directly under the `<h1>`.
  - A fourth, unlabelled column on each row holding
    `<form method="post" action="/books/remove">` with a hidden `id` input
    and a `Remove` button.
- `renderHistory(reader, entries)` (new):
  - `<h1>` "<reader>’s reading history" and a `Back to list` link to `/books`.
  - A table with columns When, Change, Title, Author, rows in the order given.
  - When is `at` shown as `YYYY-MM-DD HH:MM UTC`.
  - Change is `Added` or `Removed`.
  - No entries: "No changes recorded yet."

## Routes (`src/server.js`)

`createApp(dataFile, historyFile)` takes the history file path as a second
argument. The entry point reads `HISTORY_FILE`, defaulting to
`data/history.jsonl` next to `lists.json`.

- `POST /books`: unchanged validation. On success, `addBook`, then
  `record(historyFile, { reader, action: "added", book })`. Redirect to
  `/books`.
- `POST /books/remove` (new): reads form field `id`. Calls `removeBook`. If it
  returned a book, `record(... action: "removed" ...)`. If it returned `null`
  (double submit, stale tab, another reader's id, missing id), nothing is
  recorded. Redirect to `/books` in both cases.
- `GET /history` (new): `renderHistory(reader, entriesFor(historyFile, reader))`.
  A visitor without the reader cookie is redirected to `/login`, like
  `/books`.

## Errors

The list is written first, then the history line. If `record` throws, the
route responds `500` with plain text "The change was saved but could not be
recorded in history." The list change stands. The try/catch wraps only the
`record` calls in the two routes that change a list.

## Testing

All with `node --test` and temp files from `fs.mkdtempSync`.

- `test/history.test.js` (new):
  - `record` appends one parseable line per call.
  - After a second `record`, the file starts with exactly the bytes it held
    before.
  - `entriesFor` returns only the given reader's entries, newest first.
  - Missing file gives `[]`.
  - A malformed line between valid ones is skipped.
- `test/store.test.js`:
  - New books have a string `id`.
  - A file with id-less books gets ids on read, and they are saved (a second
    read returns the same ids).
  - `removeBook` removes only the matching book and returns it.
  - `removeBook` returns `null` and leaves the file unchanged for an unknown
    id or another reader's id.
- `test/render.test.js`:
  - Each row's Remove form carries the book's id.
  - The History link is present.
  - `renderHistory` shows rows in the given order with the formatted time,
    shows the empty state, and escapes fields.
- `test/server.test.js`:
  - Add then remove a book: `/books` no longer lists it, and `/history` shows
    Removed above Added.
  - ana posting ben's book id to `/books/remove` leaves ben's list unchanged
    and records nothing.
  - `/history` redirects a visitor without the cookie to `/login`.
  - ana's `/history` does not show ben's entries.
  - Existing tests updated for the `createApp(dataFile, historyFile)`
    signature.

## Documentation

README gains the `/history` page, the Remove button, `HISTORY_FILE`, and a
line saying history lives in `src/history.js`.

## Decisions

- **Books get a stored `id`.** Chosen over removing by row index (a stale or
  second tab can remove the wrong book) and over matching title+author+date
  (cannot tell same-day duplicates apart). Cost: the stored book shape
  changes, and existing books are migrated by assigning ids on first read.
- **History starts empty.** Chosen over backfilling `added` entries from
  existing `addedAt` dates, because those have no time of day and the history
  should only contain changes it saw happen.
- **The route records history, list first.** `server.js` calls the store and
  then `history.record`. Chosen over having `store.js` call history (couples
  the modules and doubles the files every store test needs). Writing the list
  first means history never claims a change that did not happen; the cost is
  that a failed append leaves one change unrecorded, reported to the reader as
  a 500.
- **History is a separate append-only log, not the source of truth.** Chosen
  over rebuilding lists by replaying the log, which would replace `lists.json`,
  need a data migration, and read the whole log on every page. Cost: the two
  files can disagree after a failed append. See
  `docs/hyperpowers/decisions/2026-12-29-history-separate-log.md`.
- **JSON Lines with title and author copied into each entry.** One
  `appendFileSync` per change keeps the file append-only with no read-modify-
  write, and copying the fields keeps entries readable after a book is
  removed.
- **Newest first by file order, not by timestamp.** Append order is the order
  changes happened; sorting on `at` would let a clock change reorder entries.
- **Remove is `POST /books/remove`.** Plain HTML forms cannot send `DELETE`,
  and the app has no client-side script.
