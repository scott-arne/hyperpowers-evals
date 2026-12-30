# Reading list history

## Goal

Readers can remove a book from their reading list, every add and remove is
recorded in a history, and a `/history` page shows the signed-in reader their
own entries, newest first. The history has its own module and its own
append-only file.

## Global Constraints

- No dependencies. Node built-ins only (`node:fs`, `node:http`,
  `node:crypto`, `node:test`), as today.
- Tests run with `npm test` (`node --test`) and use temp files, never
  `data/`.
- Pages stay server-rendered HTML strings. Every user-supplied value is
  passed through `escapeHtml`.
- Nothing ever rewrites, truncates or deletes lines in the history file. The
  only write is an append.

## Data

### Book ids

Each book in `lists.json` gains an `id` field, a string from
`crypto.randomUUID()`:

```json
{ "id": "3f1c…", "title": "Piranesi", "author": "Susanna Clarke", "addedAt": "2026-11-21" }
```

New books get an id when `addBook` creates them. If the store reads a
list file containing any book without an id, it assigns ids to those books
and writes the file back before returning. A Remove button rendered from one
read therefore names the same book on the next request.

### History file

The history file (default `data/history.jsonl`) holds one JSON object per
line, each line ending in `\n`:

```json
{"at":"2026-12-29T21:40:12.345Z","reader":"ana","action":"added","book":{"id":"3f1c…","title":"Piranesi","author":"Susanna Clarke"}}
```

- `at`: full ISO 8601 timestamp (`Date#toISOString()`) of the change.
- `reader`: the reader name from the sign-in cookie.
- `action`: `"added"` or `"removed"`.
- `book`: `id`, `title` and `author` copied at the time of the change, so a
  removed book still displays after it has left the list.

The history starts empty. Books already on lists when this ships get no
backfilled entries.

## Components

### `src/store.js` (changed)

- `readLists(file)` assigns missing ids as described above.
- `addBook(file, reader, { title, author }, today)` returns the book,
  now including `id`.
- New `removeBook(file, reader, id)`: removes the book with that id from
  that reader's list, writes the file, and returns the removed book. When the
  reader's list has no book with that id, it returns `null` and does not
  write the file.
- The store does not import or know about history.

### `src/history.js` (new)

- `record(file, { reader, action, book }, now = new Date())`: appends one
  line built from `now.toISOString()` and the given fields with
  `fs.appendFileSync`. Creates the file if it does not exist. Returns the
  entry it wrote.
- `entriesFor(file, reader)`: returns that reader's entries, newest first.
  Newest first means reverse file order, which is append order, so the order
  never depends on clock values. A missing file returns `[]`. A blank line
  or a line that does not parse as JSON is skipped, so a write cut short by
  a crash cannot break the page.
- The history module does not import or know about the store.

### `src/render.js` (changed)

- `renderBooks` adds a fourth, unlabelled column. Each row's cell holds a
  `<form method="post" action="/books/remove">` with a hidden `id` input and
  a `Remove` button.
- `renderBooks` adds `<p><a href="/history">History</a></p>` directly under
  the `<h1>`.
- New `renderHistory(reader, entries)`: an `<h1>` of
  `<reader>’s reading history`, a link back to `/books`, and a table with
  columns When, Change, Title, Author. When shows the `at` timestamp as
  `YYYY-MM-DD HH:MM` (UTC). Change shows `Added` or `Removed`. With no
  entries, it shows `<p>No changes recorded yet.</p>` in place of the
  table.

### `src/server.js` (changed)

- `createApp(dataFile, historyFile)`. When `historyFile` is omitted it
  defaults to `history.jsonl` in the same directory as `dataFile`, so
  existing callers and tests keep working.
- When run directly, the history file comes from `HISTORY_FILE`, defaulting
  to `data/history.jsonl`.

## Request Flow

All three routes below require sign-in and redirect to `/login` otherwise,
like `/books` today.

- `POST /books`: when title and author are present, `addBook`, then
  `record(historyFile, { reader, action: "added", book })`. Redirect to
  `/books`.
- `POST /books/remove` with form field `id`: `removeBook`. When it returns a
  book, `record(historyFile, { reader, action: "removed", book })`. When it
  returns `null` (unknown id, or a book already removed in another tab),
  nothing is recorded. Redirect to `/books` in every case.
- `GET /history`: `200` with `renderHistory(reader, entriesFor(historyFile, reader))`.

The list file is always written before the history line is appended. If the
process dies between the two writes, the history is missing that one entry;
it never records a change that did not happen.

## Error Handling

- Missing history file: treated as empty on read, created on first append.
- Unparseable history line: skipped on read, never repaired or removed.
- Remove with a missing or unknown `id`: no change, no history entry,
  redirect to `/books`.
- Errors writing either file propagate as they do for `addBook` today; this
  work adds no new error pages.
- Assumption: the app runs as a single Node process, so the existing
  read-modify-write of `lists.json` and the appends to the history file are
  not concurrent. Validate via the README's run instructions, which start one
  process; concurrent writers are out of scope.

## Testing

- `test/store.test.js`: new books carry an id; a file with id-less books
  gets ids assigned and saved, and two reads return the same ids;
  `removeBook` removes the right one of two books with identical title and
  author; an unknown id returns `null` and leaves the file unchanged.
- `test/history.test.js` (new): `record` then `entriesFor` round-trips;
  entries come back newest first; entries are filtered by reader; a missing
  file gives `[]`; a corrupt or truncated last line is skipped; a second
  `record` leaves the existing bytes of the file unchanged (prefix check).
- `test/render.test.js`: each row's Remove form carries the book id; the
  History link is present; `renderHistory` shows rows with Added/Removed and
  the formatted time; the empty case shows `No changes recorded yet.`;
  history fields are escaped.
- `test/server.test.js`: add then remove a book, and `/history` shows
  Removed above Added; ben's `/history` does not show ana's entries;
  removing an unknown id adds no history entry; `/history` redirects a
  visitor who has not signed in to `/login`.

## Documentation

`README.md` mentions removing books, the `/history` page, the history file
and the `HISTORY_FILE` variable.

## Out of Scope

Undo, editing books, filtering or paging the history, showing other readers'
history, backfilling entries for books added before this ships, and
concurrent writers.

## Decisions

- **Books get a stable id.** Removal and history entries refer to a book by
  a `crypto.randomUUID()` id, assigned to existing books on first read.
  Rejected: list position (removes the wrong book if the list changed since
  the page loaded) and title plus author (cannot tell duplicates apart).
- **History starts empty.** Every entry is a real recorded event with an
  exact time. Rejected: backfilling `added` entries from `addedAt`, which
  carries only a date and needs a run-once migration.
- **The server coordinates the two writes.** Each route updates the list,
  then appends to history; `store.js` and `history.js` do not know about
  each other. Rejected: the store writing history itself (couples the
  modules and puts a second file into every store test) and making the
  history the source of truth with lists rebuilt from it (replaces
  `lists.json`, needs a migration, replays the whole log on every page).
- **List first, then history.** A crash between writes loses one history
  entry and never records a change that did not happen. Rejected: history
  first, which can record a change that never reached the list.
- **Newest first by file order.** `entriesFor` reverses append order instead
  of sorting by `at`, so a clock change cannot reorder entries.
- **Layout A on `/books`.** Remove sits at the end of each row and the
  History link sits under the heading. Rejected: Remove at the start of each
  row and the link at the bottom, which puts History below a long list.
