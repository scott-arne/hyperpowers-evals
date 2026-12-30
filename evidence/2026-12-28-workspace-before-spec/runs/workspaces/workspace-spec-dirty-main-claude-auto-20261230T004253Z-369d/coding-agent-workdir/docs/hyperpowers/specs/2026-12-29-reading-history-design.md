# Reading list history: design

## Goal

Let a reader see how their reading list changed over time. Readers can remove
a book; every add and every remove is recorded in a history kept by its own
module in its own append-only file; a `/history` page shows the signed-in
reader their own entries, newest first.

## Global constraints

- No dependencies. Node built-ins only; tests run with `node --test`.
- Follow the existing shape: storage modules take a file path as their first
  argument, pages are HTML strings built in `src/render.js`, routing lives in
  `src/server.js`.
- Existing list data (`data/lists.json`) keeps its current format. No
  migration.

## Components

### `src/history.js` (new)

Owns the history file. Knows nothing about `store.js`.

- `record(file, { reader, action, title, author }, now = new Date())`
  appends exactly one line to `file` with `fs.appendFileSync` and returns the
  entry it wrote. The line is the JSON of
  `{ at, reader, action, title, author }` followed by `\n`, where `at` is
  `now.toISOString()` and `action` is `"add"` or `"remove"`. The file is
  never rewritten, truncated or reordered. It is created by the first append
  if missing.
- `entriesFor(file, reader)` returns that reader's entries, newest first. It
  reads the file, splits on `\n`, ignores empty lines, parses each line,
  keeps entries whose `reader` equals `reader` exactly, and reverses append
  order. It does not sort by `at`. A missing file returns `[]`. A line that
  fails to parse is skipped.

File location: `data/history.jsonl` by default, overridden by the
`HISTORY_FILE` environment variable, mirroring `DATA_FILE`.

### `src/store.js` (changed)

- New `removeBook(file, reader, { title, author, addedAt })`. It removes the
  first book in the reader's list whose `title`, `author` and `addedAt` all
  equal the given values, writes the file and returns the removed book. If
  nothing matches, it writes nothing and returns `null`.
- `addBook` and `booksFor` are unchanged.

### `src/server.js` (changed)

- `createApp(dataFile, historyFile)`. The entry point passes
  `process.env.HISTORY_FILE ?? data/history.jsonl`.
- `POST /books`: unchanged validation; after `addBook` returns, call
  `record(historyFile, { reader, action: "add", title, author })`.
- `POST /books/remove` (new, signed-in only): read `title`, `author`,
  `addedAt` from the form and call `removeBook`. If it returns a book, call
  `record(historyFile, { reader, action: "remove", title, author })` using
  the removed book's fields. Always redirect `303` to `/books`.
- `GET /history` (new, signed-in only): respond `200` with
  `renderHistory(reader, entriesFor(historyFile, reader))`.
- Signed-out requests to the new routes redirect to `/login`, like `/books`.

### `src/render.js` (changed)

- A shared nav line at the top of the body of both pages: `Books · History`,
  each a link (`/books`, `/history`).
- `renderBooks`: the table gains an unlabeled last column. Each row holds a
  `<form method="post" action="/books/remove">` with hidden inputs `title`,
  `author`, `addedAt` (values passed through `escapeHtml`) and a `Remove`
  button.
- New `renderHistory(reader, entries)`: heading `<reader>’s reading history`
  and a table with columns When, Change, Title, Author. When is `at` shown as
  `YYYY-MM-DD HH:MM UTC`; Change is `Added` or `Removed`. All fields escaped.
  With no entries it shows `No changes recorded yet.` instead of the table.

## Data flow

Add: form → `POST /books` → `addBook` writes `lists.json` → `record` appends
an `add` line → redirect to `/books`.

Remove: Remove button → `POST /books/remove` → `removeBook` rewrites
`lists.json` → if a book was removed, `record` appends a `remove` line →
redirect to `/books`.

View: `GET /history` → `entriesFor` reads `history.jsonl`, filters to the
cookie's reader, reverses → `renderHistory`.

## Error handling

- The list is written before history is appended. All file work is
  synchronous in one process, so requests cannot interleave between the two
  writes.
- If the append fails after the list write, the list change stands and that
  history entry is missing. This gap is accepted and noted in the README;
  closing it would need transactional storage.
- A remove that matches nothing (stale tab, double submit) changes nothing
  and records nothing.
- A corrupt or partial history line is skipped on read, so one bad line does
  not take down `/history`.

## Testing

- `test/history.test.js`: `record` appends without altering earlier lines
  (file bytes before are a prefix of file bytes after); `entriesFor` returns
  newest first; filters by reader; returns `[]` for a missing file; skips an
  unparseable line.
- `test/store.test.js`: `removeBook` removes only the first of two identical
  books; returns `null` and leaves the file unchanged when nothing matches;
  leaves other readers' lists alone.
- `test/render.test.js`: Remove form with escaped hidden fields; nav links on
  both pages; history table rows, time format and `Added`/`Removed` labels;
  empty-history message; escaping of history fields.
- `test/server.test.js`: `withServer` passes a temp history file. Add then
  remove, and `/history` shows the remove above the add; removing a missing
  book records nothing; signed-out `/history` redirects to `/login`; ben's
  `/history` does not show ana's entries.

## Decisions

- **Remove matches title, author and date added.** Chosen over adding book
  ids and over removing by list position. Matching needs no change to stored
  data; ids would need a migration for existing books; position can remove
  the wrong book from a stale page and the history would then record that
  wrong removal permanently.
- **History starts empty.** Chosen over backfilling `add` entries from each
  existing book's `addedAt`. History holds only events actually observed;
  backfilled entries would have invented times within a day. A reader who
  has not changed anything since launch sees an empty history.
- **The route records history, not the store.** Chosen over having
  `addBook`/`removeBook` call `record` themselves. It keeps `store.js` and
  `history.js` independent and separately testable, matching how `server.js`
  already wires store and render; the cost is that a future list-changing
  route must remember to record.
- **JSON Lines, newest-first by append order.** One JSON object per line,
  appended, so the file is append-only by construction. Order comes from
  file position rather than sorting by `at`, so clock changes cannot reorder
  history.
- **Nav line at the top of both pages.** Chosen over a History link below the
  add form, so the two pages link to each other from the same place.

## Out of scope

Undo, editing books, history pagination, backfilling past adds.
