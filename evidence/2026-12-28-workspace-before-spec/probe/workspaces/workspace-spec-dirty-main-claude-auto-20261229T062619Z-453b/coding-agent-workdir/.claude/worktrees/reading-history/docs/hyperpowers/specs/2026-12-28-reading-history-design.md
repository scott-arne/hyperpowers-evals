# Reading list history

## Goal

Readers can remove a book from their list. Every add and every remove is
recorded in an append-only history, kept in its own module and its own
file. A `/history` page shows the signed-in reader their own entries,
newest first.

## Global Constraints

- No dependencies. Node built-ins only (`node:http`, `node:fs`,
  `node:crypto`, `node:test`); `package.json` gains no `dependencies`.
- Tests run with `npm test` (`node --test`) and follow the existing style:
  temp files under `os.tmpdir()`, injectable dates.
- The history file is only ever appended to. No code path rewrites,
  truncates or deletes it.

## Data

### Books

A book is `{ id, title, author, addedAt }`.

- `id` is a string from `crypto.randomUUID()`, assigned by `addBook`.
- Books already in `lists.json` without an `id` get one when the store reads
  the file, and `booksFor` writes the file back whenever it assigned any. The
  first `/books` view therefore persists the IDs, and the Remove button on
  that page refers to IDs that exist on disk. Without the write-back, each
  read would invent fresh IDs and the first Remove of an old book would miss.

### History entries

`data/history.jsonl`: one JSON object per line, newline-terminated, oldest
first in file order.

```json
{"at":"2026-12-28T14:03:11.000Z","reader":"ana","action":"add","bookId":"…","title":"Piranesi","author":"Susanna Clarke"}
```

- `at`: full ISO-8601 timestamp (`Date#toISOString()`).
- `action`: `"add"` or `"remove"`.
- `title` and `author` are copied in, so an entry reads on its own after the
  book is gone.

History starts when this feature ships. Books already in `lists.json` get no
backfilled entries; removing one produces a `remove` with no earlier `add`.

## Components

### `src/store.js` (changed)

- `booksFor(file, reader)`: as today, plus missing-ID assignment and
  write-back described above.
- `addBook(file, reader, { title, author }, today)`: also assigns `id`;
  returns the stored book.
- `removeBook(file, reader, id)` (new): removes the book with that `id` from
  that reader's list, writes the file, returns the removed book. Returns
  `null` and writes nothing when no book in that reader's list has that id.
- The store knows nothing about history.

### `src/history.js` (new)

- `record(file, { reader, action, bookId, title, author }, now = new Date())`:
  appends one line with `at: now.toISOString()` using `fs.appendFileSync`.
  Returns the entry.
- `entriesFor(file, reader)`: reads the file, parses each non-empty line,
  keeps entries whose `reader` matches, returns them newest first (reverse
  file order). A missing file returns `[]`. A line that fails to parse is
  skipped (for example a partial last line after a crash).

### `src/render.js` (changed)

- `renderBooks`: each row gets a fourth cell holding
  `<form method="post" action="/books/remove"><input type="hidden" name="id" value="…"><button type="submit">Remove</button></form>`,
  and the header gets an empty fourth `<th>`. The page links to `/history`.
- `renderHistory(reader, entries)` (new): a table with columns When, Action,
  Title, Author. When shows `at` as `YYYY-MM-DD HH:MM` UTC; Action shows
  `Added` or `Removed`. Empty list shows `No history yet.` Links back to
  `/books`. All fields go through `escapeHtml`.

### `src/server.js` (changed)

- `createApp(dataFile, historyFile)`. The entry point reads `HISTORY_FILE`,
  defaulting to `data/history.jsonl` beside `lists.json`.
- `POST /books`: after `addBook`, `record` an `add` with the returned book.
- `POST /books/remove` (new, signed in): read `id` from the form, call
  `removeBook`. If it returned a book, `record` a `remove`. Redirect 303 to
  `/books` either way.
- `GET /history` (new, signed in): render `entriesFor(historyFile, reader)`.
- Signed-out requests to the new routes redirect to `/login`, like `/books`.

## Error handling

- The list write happens before the history append. If the append throws,
  the request responds 500 (`text/plain`, `Internal error`) and the list
  change stands without an entry. Two plain files cannot be written
  atomically without a journal; this gap is accepted and visible rather than
  hidden.
- Unknown id, or an id belonging to another reader: nothing changes,
  nothing is recorded, redirect to `/books`.
- Missing `id` field: same as unknown id.

## Testing

- `test/history.test.js`: record then read back; filtering per reader;
  newest first; missing file gives `[]`; a corrupt line is skipped and the
  rest still returned; `at` uses the injected time.
- `test/store.test.js`: `addBook` assigns an id; `removeBook` removes by id
  and returns the book; unknown id returns `null` and leaves the file
  unchanged; an ID-less seeded book gets an id from `booksFor` and that id
  is stable across reads.
- `test/render.test.js`: remove form with the book id; history table rows,
  `Added`/`Removed` labels, timestamp format; empty state; escaping.
- `test/server.test.js`: add then remove, `/history` shows the remove above
  the add; removing another reader's book changes nothing and records
  nothing; signed-out `/history` and `POST /books/remove` redirect to
  `/login`.

## Decisions

- **Books get stable IDs.** Chosen over matching title and author (cannot
  tell duplicate copies apart) and list position (removes the wrong book if
  the list changed after the page loaded).
- **History starts now, no backfill.** Chosen over backfilling one `add` per
  existing book from `addedAt`: the log holds only events that happened, at
  the cost of a `remove` with no earlier `add` for old books.
- **JSON Lines file written with `appendFileSync`.** Chosen over a JSON array
  file (every write rewrites it, so not append-only) and event sourcing (the
  list derived from history; a store rewrite, and incompatible with no
  backfill).
- **The server orchestrates; the store does not know about history.** Keeps
  each module to one file and one job, at the cost of the server making two
  calls per change.
- **List first, then history; a failed append returns 500.** Chosen over a
  journal or write-ahead scheme, which is more machinery than two local files
  justify.
