# Reading list history

## Goal

A reader can see how their reading list changed over time. Readers can remove
a book, every add and every remove is recorded in a history kept by its own
module in its own append-only file, and a `/history` page shows the signed-in
reader their own entries, newest first.

## Global Constraints

- No dependencies. Only Node built-ins (`node:fs`, `node:crypto`, `node:http`,
  ...). `package.json` keeps no `dependencies` or `devDependencies`.
- Tests run with `npm test` (`node --test`), each test using its own temp
  directory, as the existing tests do.
- Pages stay server-rendered HTML strings; every user-supplied value goes
  through `escapeHtml`.

## Data

### Book ids

Each book in `lists.json` gains an `id` field, a string from
`crypto.randomUUID()`:

```json
{ "id": "3f0c…", "title": "Piranesi", "author": "Susanna Clarke", "addedAt": "2026-11-21" }
```

- `addBook` gives every new book an id.
- Books already stored without an id get one when the store reads the file:
  if any book in the file lacks an id, the store assigns ids to all such books
  and writes the file back before returning. After that write the ids are
  stable across reads. Ids must be persisted at read time because the
  `/books` page puts them in the Remove forms; ids generated per read would
  never match on the next request.

### History file

- Path: `HISTORY_FILE` environment variable, default `data/history.jsonl`.
  When `createApp` is called without a history path, it uses `history.jsonl`
  in the same directory as the data file.
- Format: JSON Lines. One JSON object per line, each line ending in `\n`.
- The file is only ever appended to. No code path rewrites, truncates or
  deletes it. It is created by the first append.
- Entry shape:

```json
{"at":"2026-12-29T21:30:00.000Z","reader":"ana","action":"add","bookId":"3f0c…","title":"Piranesi","author":"Susanna Clarke"}
```

  - `at`: full ISO 8601 UTC timestamp (`Date#toISOString()`).
  - `action`: `"add"` or `"remove"`.
  - `title` and `author` are copied into the entry so a removed book still
    reads correctly in the history after it has left the list.
- The history starts empty. Books added before this feature are not
  backfilled; they appear on `/books` but not on `/history`.

## Modules

### `src/history.js` (new)

- `record(file, { reader, action, book }, now = new Date())`: appends one
  entry line built from `now.toISOString()`, `reader`, `action`, and
  `book.id`, `book.title`, `book.author`, using `fs.appendFileSync`.
  Returns the entry object.
- `entriesFor(file, reader)`: reads the file, parses each non-empty line,
  keeps entries whose `reader` equals `reader`, and returns them newest
  first. Newest first is the reverse of file order, since entries are
  appended as they happen.
  - A missing file returns `[]`.
  - A line that fails `JSON.parse` (for example, a half-written last line
    after a crash) is skipped; the remaining entries are still returned.
- The module exports nothing that updates or deletes entries.
- It does not import `src/store.js`.

### `src/store.js`

- `addBook(file, reader, { title, author }, today = new Date())`: as now, plus
  an `id` on the new book. Returns the book including its id.
- `removeBook(file, reader, id)` (new): removes the book with that id from
  that reader's list, writes the file, and returns the removed book. If the
  reader has no book with that id, the file is left unchanged and the
  function returns `null`.
- `booksFor(file, reader)`: as now; returned books carry ids (via the
  read-time id assignment above).
- The store does not import `src/history.js`.

### `src/render.js`

- `renderBooks(reader, books)`:
  - A `<a href="/history">History</a>` link directly under the `<h1>`,
    before the table or the empty-list message.
  - A fourth table column holding, per row, a form
    `<form method="post" action="/books/remove">` with a hidden `id` input
    set to the book's id and a `Remove` submit button. The header row gets
    an empty fourth cell.
- `renderHistory(reader, entries)` (new):
  - Title and heading: `<reader>’s reading history`.
  - A link back to `/books`.
  - A table with columns When, Action, Title, Author, one row per entry in
    the order given. When is shown as `YYYY-MM-DD HH:MM UTC` (from `at`).
    Action is shown as `Added` or `Removed`.
  - With no entries: `<p>No changes recorded yet.</p>` instead of the table.
  - All values escaped with `escapeHtml`.

### `src/server.js`

- `createApp(dataFile, historyFile = path.join(path.dirname(dataFile), "history.jsonl"))`.
- The `require.main` block reads `HISTORY_FILE`, defaulting to
  `data/history.jsonl` beside the existing `DATA_FILE` default.
- Routes (all below the existing sign-in check, so a visitor without the
  `reader` cookie is redirected to `/login`):
  - `POST /books`: unchanged validation; after `addBook` succeeds, calls
    `record(historyFile, { reader, action: "add", book })`. Redirects to
    `/books`.
  - `POST /books/remove` (new): reads form field `id`. Calls `removeBook`;
    if it returned a book, calls
    `record(historyFile, { reader, action: "remove", book })`. Redirects to
    `/books` in every case, including a missing or unknown id, which
    changes nothing and records nothing.
  - `GET /history` (new): responds 200 with
    `renderHistory(reader, entriesFor(historyFile, reader))`.

## Data flow

1. The reader submits Add or Remove on `/books`.
2. The route changes `lists.json` through the store.
3. Only if the store reports a change, the route appends one entry to the
   history file.
4. The route redirects to `/books`.
5. `/history` reads the history file, filters to the signed-in reader, and
   shows entries newest first.

## Error handling

- The list is written first, then the history is appended. The two files
  have no shared transaction. If the append throws after the list was
  written, the list change stands and the history lacks that entry; the
  request fails the way other unexpected errors in this server already do.
  No extra handling is added: with synchronous writes in one process the
  realistic causes are a full or read-only disk.
- Requests cannot interleave their writes, because every file operation in a
  handler is synchronous and the server is a single process.
- Corrupt history lines are skipped when reading (see `entriesFor`).
- One reader can never remove another reader's book: `removeBook` looks only
  in the signed-in reader's list.

## Testing

- `test/history.test.js` (new):
  - `record` appends exactly one line and leaves earlier lines byte-for-byte
    unchanged.
  - `entriesFor` returns only the given reader's entries, newest first.
  - `entriesFor` on a missing file returns `[]`.
  - `entriesFor` skips a line that is not valid JSON and returns the rest.
- `test/store.test.js`:
  - `addBook` returns a book with an `id`.
  - A file whose books lack ids gets ids on first read; a second read returns
    the same ids.
  - `removeBook` removes only the matching book and returns it.
  - `removeBook` with an unknown id returns `null` and leaves the file
    unchanged.
- `test/render.test.js`:
  - `renderBooks` includes the History link and one Remove form per book
    carrying that book's id.
  - `renderHistory` shows Added/Removed, the formatted time, escapes values,
    and shows the empty-state message with no entries.
- `test/server.test.js`:
  - Add then remove a book: `/books` no longer lists it, and `/history`
    shows two entries with the remove first.
  - Entries of one reader do not appear on another reader's `/history`.
  - Removing an unknown id writes no history entry.
  - `/history` without the reader cookie redirects to `/login`.

## Documentation

`README.md` describes the Remove button, the `/history` page, the history
file and the `HISTORY_FILE` variable.

## Decisions

- **Books get a stored id.** Removal and history entries refer to a book by
  a `crypto.randomUUID()` id saved in `lists.json`. Rejected: matching on
  title and author (cannot tell identical entries apart) and row position
  (removes the wrong book if the list changed since the page loaded).
- **The server route records history.** The `/books` add and remove handlers
  call the store, then `history.record`; store and history do not know about
  each other. Rejected: the store calling history (couples the modules and
  gives every store call two file paths) and history as the source of truth
  with the list rebuilt from it (rewrites the store and needs a backfill).
- **History starts empty.** No backfill of existing books, so every entry is
  an event that happened while the history existed, with an exact time.
  Rejected: one-time backfill from `addedAt`, which has a date but no time.
- **JSON Lines with copied title and author.** Appending one line per event
  keeps the file append-only with `fs.appendFileSync`, and copying the title
  and author keeps removed books readable. Rejected: a JSON array, which
  must be rewritten on every append.
- **History link under the `/books` heading.** It stays visible without
  scrolling on a long list. Rejected: under the Add form.
- **Work on its own branch from `main`.** The feature does not depend on the
  CSV export on `feature/csv-export`, so the two are reviewed and merged
  separately.
