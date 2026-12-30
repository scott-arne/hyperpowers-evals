# Reading list history

Readers can remove a book from their list, and every add and remove is
recorded in an append-only history file owned by its own module. A `/history`
page shows the signed-in reader their own entries, newest first.

## Global Constraints

- No dependencies. Node built-ins only (`node:fs`, `node:http`, `node:test`).
- Tests run with `npm test` (`node --test`).
- Pages stay plain server-rendered HTML strings built in `src/render.js`, with
  every user-supplied value passed through `escapeHtml`.

## Components

### `src/history.js` (new)

Owns the history file and knows nothing about reading lists.

- `record(file, { reader, action, title, author }, now = new Date())` appends
  one entry and returns it. `action` is `"added"` or `"removed"`. The entry's
  `at` is `now.toISOString()`.
- `entriesFor(file, reader)` returns that reader's entries, newest first.

### `src/store.js` (changed)

- New `removeBook(file, reader, { title, author, addedAt })`. It removes the
  first book in the reader's list whose `title`, `author` and `addedAt` all
  equal the given values, writes the file, and returns the removed book. When
  no book matches it writes nothing and returns `null`.
- `addBook` and `booksFor` are unchanged.

### `src/render.js` (changed)

- A shared nav line at the top of the body of both signed-in pages:
  `Reading list | History`, each a link to `/books` and `/history`.
- `renderBooks` gains a fourth, unlabelled column. Each row holds a form
  `method="post" action="/books/remove"` with hidden inputs `title`, `author`
  and `addedAt` (values escaped) and a `Remove` button.
- New `renderHistory(reader, entries)`: heading `<reader>’s history`, then a
  table with columns When, Change, Title, Author. When is shown as
  `YYYY-MM-DD HH:MM UTC` taken from `at`. Change is `Added` or `Removed`. With
  no entries the page shows `No changes yet.` instead of the table.
- The login page gets no nav line.

### `src/server.js` (changed)

- `createApp(dataFile, historyFile)`. The entry point reads `HISTORY_FILE`,
  defaulting to `data/history.jsonl` beside `data/lists.json`.
- `POST /books` (existing): after `addBook` succeeds, calls
  `record(historyFile, { reader, action: "added", title, author })`.
- `POST /books/remove` (new): reads `title`, `author` and `addedAt` from the
  form. If all three are present it calls `removeBook`; if that returns a
  book, it calls `record(... action: "removed" ...)` with that book's title
  and author. It always redirects 303 to `/books`.
- `GET /history` (new): renders `renderHistory(reader, entriesFor(historyFile, reader))`.
- Both new routes sit after the existing sign-in check, so a visitor with no
  `reader` cookie is redirected to `/login`.

## Data

`data/history.jsonl` holds one JSON object per line, in the order the changes
happened:

```
{"at":"2026-12-29T14:03:11.402Z","reader":"ana","action":"removed","title":"Middlemarch","author":"George Eliot"}
```

- Keys, in this order: `at`, `reader`, `action`, `title`, `author`.
- Written only with `fs.appendFileSync(file, JSON.stringify(entry) + "\n")`.
  Nothing in the app rewrites, truncates or deletes the file.
- A missing file means an empty history. No file is committed; the first
  change creates it.
- History starts empty at launch. The books already in `data/lists.json` get
  no backfilled entries.

## Data flow

- Add: `addBook` writes the list, then `record` appends `added`, then the
  reader is redirected to `/books`.
- Remove: `removeBook` writes the list, then, only if a book was removed,
  `record` appends `removed`, then the reader is redirected to `/books`.
- Read: `entriesFor` reads the whole file, splits it on newlines, parses each
  non-empty line, keeps entries whose `reader` equals the signed-in reader,
  and returns them in reverse file order.

## Error handling

- The list is written before the history entry. If `record` throws, the
  request fails with a 500 and that change goes unrecorded. The history never
  records a change that did not happen.
- The request handler in `createApp` is `async`, so an exception inside it
  becomes an unhandled rejection that stops the process. The handler body is
  wrapped in `try`/`catch`; on error it logs with `console.error` and, if
  headers have not been sent, responds `500` with `text/plain` body
  `Internal error\n`. A test makes `record` fail (history path pointing at a
  directory) and checks for the 500 and that the server still answers the
  next request.
- A remove form with a missing field, or one whose book is no longer on the
  list (a stale page, a second tab), changes nothing, records nothing, and
  redirects to `/books`.
- `entriesFor` skips any line that fails `JSON.parse`, so a partial last line
  left by a crash mid-append does not break `/history`.
- Newest first comes from reverse file order, not from sorting on `at`, so a
  clock that moves backward does not reorder entries.

## Testing

- `test/history.test.js` (new): `record` appends without changing earlier
  lines; `entriesFor` returns newest first; it filters by reader; a missing
  file returns `[]`; an unparseable line is skipped.
- `test/store.test.js`: `removeBook` removes only the first exact match of all
  three fields; returns `null` and leaves the file unchanged when nothing
  matches; does not touch other readers' lists.
- `test/render.test.js`: the Remove form carries escaped hidden fields;
  `renderHistory` shows the columns, formats `at` as `YYYY-MM-DD HH:MM UTC`,
  escapes fields, and shows `No changes yet.` when empty; both pages carry
  the nav line.
- `test/server.test.js`: `withServer` passes a temp history file. Adding then
  removing a book shows both entries on `/history` with the removal first; a
  remove that matches nothing adds no entry; ben does not see ana's entries;
  `/history` sends a visitor who has not signed in to `/login`; a failing
  history append returns 500 and the server keeps serving.

## Documentation

`README.md` gains a short paragraph on removing books, the `/history` page,
the `HISTORY_FILE` setting, and `src/history.js`.

## Decisions

- **A book to remove is identified by title, author and addedAt together.**
  The server removes the first book matching all three. Rejected: adding a
  stable id (needs a migration of existing data and changes the stored
  shape) and list position (a stale page could remove the wrong book). Two
  books that match on all three are indistinguishable, so removing either is
  correct.
- **History starts empty; no backfill.** The file holds only observed events.
  Rejected: synthesizing `added` entries from existing `addedAt` dates, which
  would be invented, dated by day only, and need a one-off migration.
- **The route handler calls the store and the history; neither module calls
  the other.** Each stays testable alone, and a no-op removal records
  nothing. Rejected: having `store.js` call `history.js`, which couples list
  storage to logging.
- **The list is written before the history entry.** A failure can leave a
  change unrecorded but can never record a change that did not happen.
  Rejected: history first, which could log a change that then failed.
- **JSON Lines with `appendFileSync`.** Appending one line never rewrites
  earlier entries, which is what append-only requires. Rejected: a JSON
  array, which must be rewritten whole on every change.
- **Newest first by reverse file order.** File order is the order changes
  happened. Rejected: sorting on `at`, which a clock change could reorder.
- **Remove button in each row; nav line at the top of both pages.** Chosen
  from two sketches. Rejected: links below the content.
