# Reading list history: design

Date: 2026-12-29
Branch: `reading-history` (from `main`)

## Goal

A reader can remove a book from their list. Every add and every remove is
recorded in an append-only history file owned by its own module, and a
`/history` page shows the signed-in reader their own entries, newest first.

## Global Constraints

- No dependencies. Only Node built-ins (`node:fs`, `node:crypto`, `node:http`,
  `node:path`). `package.json` gains no `dependencies` or `devDependencies`.
- Tests run with `npm test` (`node --test`), as today.
- Pages stay plain HTML strings built in `src/render.js`; every user-supplied
  value is passed through `escapeHtml`.

## Data

### Book ids

Each book gains an `id` field set to `crypto.randomUUID()` when it is added.

A book is stored as
`{ "id": "…", "title": "…", "author": "…", "addedAt": "YYYY-MM-DD" }`.

Books written before this change have no `id`. When `store.js` reads the lists
file and finds any book without an `id`, it assigns one to each such book and
writes the file back before returning. Writing back at once means a book's id
does not change between page loads, so a Remove button rendered on an earlier
page still matches its book.

### History file

- Path: the `HISTORY_FILE` environment variable; otherwise `history.jsonl` in
  the same directory as the lists file (default `data/history.jsonl`).
- Format: JSON Lines. One JSON object per line, each line ending in `\n`.
- The file is only ever written with `fs.appendFileSync`. No code rewrites,
  truncates or deletes lines.
- Entry shape:

  ```json
  {"at":"2026-12-29T14:05:12.345Z","reader":"ana","action":"removed","bookId":"…","title":"Middlemarch","author":"George Eliot"}
  ```

  - `at`: full ISO 8601 timestamp in UTC (`Date#toISOString()`).
  - `action`: `"added"` or `"removed"`.
  - `title` and `author` are copied into the entry because a removed book is
    no longer in the list to look up.

History starts when this feature ships. Books already on a list get no
entries.

## Modules

### `src/history.js` (new)

- `record(file, { reader, action, bookId, title, author }, now = new Date())`
  appends one entry line with `at = now.toISOString()` and returns the entry.
- `entriesFor(file, reader)` returns that reader's entries, newest first.
  - A missing file returns `[]`.
  - Blank lines and lines that fail `JSON.parse` are skipped, so a line cut
    short by a crash mid-append does not break the page.
  - Order is the reverse of file order. The file is written in the order
    changes happen, so its order is the true order; sorting by `at` is not
    used.

The module knows nothing about `store.js`.

### `src/store.js` (changed)

- `readLists(file)` assigns missing ids and saves, as described under Book ids.
- `addBook(file, reader, { title, author }, today = new Date())` gives the new
  book an `id` and returns the stored book (with `id`).
- `removeBook(file, reader, id)` (new) removes the book with that id from the
  reader's list, saves, and returns the removed book. If the reader has no
  book with that id it returns `null` and does not write the file.

The module knows nothing about `history.js`.

### `src/render.js` (changed)

- `renderBooks(reader, books)`:
  - A `History` link (`<a href="/history">History</a>`) directly under the
    `<h1>`.
  - A fourth, unlabeled column on each row holding a form:
    `<form method="post" action="/books/remove"><input type="hidden" name="id" value="…"><button type="submit">Remove</button></form>`.
    The id is escaped.
  - The add form is unchanged.
- `renderHistory(reader, entries)` (new):
  - Title and `<h1>`: `<reader>’s history`.
  - A `Back to your list` link to `/books` under the `<h1>`.
  - A table with columns When, Change, Title, Author. When is formatted as
    `YYYY-MM-DD HH:MM UTC` (from `at`). Change is `Added` or `Removed`.
  - With no entries: `<p>No changes recorded yet.</p>`.
  - Under the table or empty message, always: a note that history is kept from
    the first change after this feature shipped and books added earlier do not
    appear.
  - Every value is escaped.

### `src/server.js` (changed)

- `createApp(dataFile, historyFile = path.join(path.dirname(dataFile), "history.jsonl"))`.
  The entry point passes `process.env.HISTORY_FILE` when set.
- `POST /books`: unchanged validation. When `addBook` runs, the server then
  calls `record(historyFile, { reader, action: "added", bookId, title, author })`.
  An empty title or author adds nothing and records nothing.
- `POST /books/remove` (new): reads form field `id`, calls `removeBook`. When it
  returns a book, the server records a `"removed"` entry. Either way it
  redirects (303) to `/books`. A missing or unknown id records nothing.
- `GET /history` (new): renders `renderHistory(reader, entriesFor(historyFile, reader))`.
- Both new routes sit after the existing sign-in check, so a visitor without
  the `reader` cookie is redirected to `/login`.
- A reader can only ever read or change their own list and history, because
  the reader name comes from the cookie and is never taken from the form or URL.

## Error handling

- Order of writes: the list file first, then the history append.
- The request handler is wrapped in a try/catch. On an exception it logs the
  error with `console.error` and responds `500` with a plain-text body (if
  headers have not been sent). Today an exception would leave the request
  hanging.
- If the history append fails after the list was saved, the list change stays
  and the request returns 500. History then lacks that one entry. This is
  preferred over history recording a change that did not happen.
- Concurrency: the app is one Node process and all file calls are synchronous,
  so writes from two requests cannot interleave.
- Assumption: one server process uses a given data directory at a time,
  validate via the user's review of this spec (the README will state it as a
  requirement).

## Testing

All with `node:test` and `node:assert/strict`, using temp directories as the
existing tests do.

- `test/history.test.js` (new): `record` appends lines in call order; entries
  are kept per reader; `entriesFor` returns newest first; a missing file
  returns `[]`; a cut-off last line and blank lines are skipped; `record`
  never rewrites earlier lines (file content before is a prefix of content
  after).
- `test/store.test.js`: added books have an `id`; `removeBook` removes only the
  matching book and returns it; `removeBook` with an unknown id returns `null`
  and leaves the file unchanged; books missing `id` get one on read, and the
  same id is returned on a second read. The existing deep-equality tests are
  updated to account for `id`.
- `test/render.test.js`: each row has a Remove form carrying its escaped id;
  the History link is present; `renderHistory` lists entries in the given
  order with formatted time; the empty state; escaping of history fields.
- `test/server.test.js`: add then remove then `GET /history` shows `Removed`
  above `Added`; removing an unknown id records nothing; a signed-out visitor
  to `/history` and to `POST /books/remove` is redirected to `/login`; one
  reader's history does not show another's entries.

## Documentation

README: describe removing a book, the `/history` page, the history file and
`HISTORY_FILE`, and that one server process should use a data directory at a
time.

## Out of scope

Undo, editing a book, backfilling history for existing books, paging through
history, exporting history (including to CSV), and changes to the CSV export
on `feature/csv-export`.

## Decisions

- **Books get a UUID `id`.** Chosen over removing by list position (a stale
  page can delete the wrong book) and by title plus author (cannot tell
  duplicates apart, and history could not name the exact book). Costs a
  one-time id assignment for existing books on first read.
- **History starts now; no backfill.** Chosen over writing `added` entries for
  existing books from `addedAt`: those have only a date, so their order within
  a day would be invented, and a one-off migration must never run twice.
- **The server records history; store and history stay independent.** Chosen
  over the store writing history itself (couples the two modules and the store
  needs a second file path) and over making history the source of truth
  (rewrites the store and needs the backfill rejected above). Cost: any new
  code path that changes lists must also call `record`.
- **JSON Lines written only by append.** One self-contained line per entry
  makes appends cheap and lets the reader skip a torn last line. Chosen over
  a JSON array, which must be rewritten whole on every change and is not
  append-only.
- **List write first, then history append.** On a failure between the two,
  history misses an entry instead of claiming a change that never happened.
- **Newest first by reversing file order.** File order is the order changes
  happened; sorting by timestamp could reorder entries if the clock moves.
- **Layout: Remove button at the end of each row, History link under the
  heading.** Chosen over an unlabeled ✕ at the row start with the link at the
  page bottom, which is less clear and easy to miss.
