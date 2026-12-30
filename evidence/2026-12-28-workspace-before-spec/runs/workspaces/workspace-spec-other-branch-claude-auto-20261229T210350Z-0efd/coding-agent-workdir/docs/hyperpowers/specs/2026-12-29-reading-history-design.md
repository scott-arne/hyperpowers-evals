# Reading list history

## Goal

A reader can see how their reading list changed over time. Readers can remove a
book from their list. Every add and every remove is recorded in a history kept
by its own module in its own append-only file. A `/history` page shows the
signed-in reader their own entries, newest first.

## Global Constraints

- No dependencies. Node built-ins only (`node:fs`, `node:crypto`, `node:http`,
  `node:test`).
- Tests run with `npm test` (`node --test`), as today.
- Work happens on the branch `reading-history`, started from `main`. It does
  not include the CSV export work on `feature/csv-export`.
- The history file is only ever appended to. No code path rewrites or truncates
  it.

## Current State

- `src/store.js` keeps every reader's list in one JSON file
  (`data/lists.json`), keyed by reader name, rewritten whole on each change. A
  book is `{ title, author, addedAt }` with `addedAt` as `YYYY-MM-DD`. There is
  no id and no remove.
- `src/server.js` exposes `GET/POST /login`, `GET /books`, `POST /books`.
  The reader is the `reader` cookie.
- `src/render.js` renders pages as HTML strings; all user text goes through
  `escapeHtml`.

## Design

### Book ids (`src/store.js`)

- `addBook(file, reader, { title, author }, today)` adds an `id` field to the
  new book, from `crypto.randomUUID()`, and returns the book including its id.
- `readLists(file)` assigns an id to any book that has none (the books already
  in `data/lists.json`) and, if it assigned any, writes the file back once.
  Later reads find the ids and change nothing, so a book's id stays the same
  across page loads.
- New `removeBook(file, reader, id)` removes the book with that id from that
  reader's list, writes the file, and returns the removed book. When the reader
  has no book with that id, it returns `null` and does not write the file.
- `booksFor` is unchanged apart from now returning books with `id`.
- Exports: `addBook`, `booksFor`, `removeBook`.

### History module (`src/history.js`)

The file is JSON Lines: one JSON object per line, each line ending in `\n`.
Default location `data/history.jsonl`.

An entry:

```json
{"at":"2026-12-29T14:05:12.345Z","reader":"ana","action":"remove","bookId":"3f0c…","title":"Middlemarch","author":"George Eliot"}
```

- `at`: full ISO timestamp (`Date.prototype.toISOString`, UTC).
- `action`: `"add"` or `"remove"`.
- `title` and `author` are copied into the entry, so an entry still reads
  correctly after the book has left the list.

Functions:

- `recordChange(file, { reader, action, book }, now = new Date())` appends one
  entry with `fs.appendFileSync`, creating the file if it does not exist, and
  returns the entry.
- `historyFor(file, reader)` returns that reader's entries, newest first. It
  reads the file, splits it into lines, skips blank lines and lines that fail
  `JSON.parse` (a crash mid-append can leave a partial last line), keeps the
  entries whose `reader` equals the argument, and reverses them. The file is in
  the order changes happened, so reversing gives newest first and keeps the
  order of entries that share a timestamp. A missing file returns `[]`.
- Exports: `recordChange`, `historyFor`.

History starts empty. Books already on a list when this ships get no
backfilled entries.

### Routes (`src/server.js`)

- `createApp(dataFile, historyFile)`. When `historyFile` is omitted it is
  `path.join(path.dirname(dataFile), "history.jsonl")`, so existing callers and
  tests keep working.
- Running with `npm start`, `historyFile` comes from the `HISTORY_FILE`
  environment variable, defaulting to `data/history.jsonl`.
- `POST /books`: after `addBook` succeeds, call `recordChange` with action
  `"add"` and the returned book. Missing title or author still records nothing.
- `POST /books/remove`: reads form field `id`. Calls `removeBook`; if it
  returned a book, calls `recordChange` with action `"remove"` and that book.
  Always redirects (303) to `/books`. A missing or unknown id changes nothing.
- `GET /history`: responds 200 with `renderHistory(reader, historyFor(historyFile, reader))`.
- `/books/remove` and `/history` sit after the existing sign-in check, so a
  visitor without the `reader` cookie is redirected to `/login`.
- Write order: the list is written before the history entry. If the process
  dies between the two writes, history lacks that one entry while the list is
  correct. No new error handling is added: a failed write fails the request the
  same way it does today.

### Pages (`src/render.js`)

- `renderBooks(reader, books)`: the table gets a fourth, unlabelled column. Each
  row holds a form `method="post" action="/books/remove"` with a hidden input
  `name="id"` carrying the book's id and a `Remove` submit button. Below the add
  form, a link `<a href="/history">History</a>`. The link appears on the empty
  list page too.
- New `renderHistory(reader, entries)`: heading `<reader>’s reading history`,
  then a table with columns When, Change, Title, Author. When shows
  `YYYY-MM-DD HH:MM` taken from the UTC ISO timestamp. Change shows `Added` for
  `"add"` and `Removed` for `"remove"`. With no entries it shows
  `No changes yet.` instead of the table. A `<a href="/books">Back to your list</a>`
  link follows. All entry fields and the reader name go through `escapeHtml`.
- Exports: `escapeHtml`, `renderBooks`, `renderHistory`, `renderLogin`.

### Other changes

- README: describe removing a book, the `/history` page, the history file and
  the `HISTORY_FILE` variable.
- `.gitignore`: add `.hyperpowers/` (brainstorming mockups).

## Testing

All with `node:test` and temp files under `os.tmpdir()`.

- `test/history.test.js`
  - `recordChange` then `historyFor` returns the entry with `at`, `reader`,
    `action`, `bookId`, `title`, `author`.
  - Entries come back newest first.
  - Another reader's entries are not returned.
  - A missing file returns `[]`.
  - A blank line and an unparseable line in the file are skipped; the
    surrounding entries are still returned.
  - Recording appends: earlier lines in the file are unchanged.
- `test/store.test.js`
  - Existing tests updated to allow the `id` field.
  - `addBook` gives each book a distinct id.
  - A list file written without ids gets ids on first read, and a second read
    returns the same ids.
  - With two books of the same title, `removeBook` removes only the one whose id
    it was given.
  - `removeBook` with an unknown id returns `null` and leaves the list as it was.
- `test/render.test.js`
  - `renderBooks` has a remove form per row carrying that book's id, and the
    History link.
  - `renderHistory` shows When/Change/Title/Author, `Added`/`Removed`, and the
    `YYYY-MM-DD HH:MM` time.
  - `renderHistory` with no entries shows `No changes yet.`
  - `renderHistory` escapes entry fields.
- `test/server.test.js`
  - Removing a book via `POST /books/remove` drops it from `/books`.
  - After an add and a remove, `/history` shows both, the remove first.
  - Changes by `ben` do not appear on `ana`'s `/history`.
  - `/history` without the cookie redirects to `/login`.

## Decisions

- **History is a side record next to the lists.** `lists.json` stays the source
  of truth for `/books`; the server writes the list, then appends to history.
  Rejected: having `store.js` call history itself (couples the two modules and
  every store call needs both paths), and making history the source of truth
  that `/books` replays (reads the whole log per page load, needs existing lists
  converted to entries, largest rewrite). Cost accepted: a crash between the two
  writes can leave one change unrecorded.
- **Books get a random id.** Remove posts the id, so it removes the book the
  reader clicked even from a stale page or with duplicate titles. Rejected:
  removing by list position (wrong book after a change in another tab) and by
  title+author+date (cannot tell exact duplicates apart). Existing books get ids
  on first read.
- **History starts empty.** No backfill for books added before history existed,
  so history never contains an entry it did not observe. Rejected: backfilling an
  add per existing book dated from `addedAt` (needs a migration and has no time
  of day).
- **JSON Lines with `appendFileSync`.** One self-contained line per change keeps
  the file append-only and lets a reader skip a damaged line without losing the
  rest. Title and author are copied into each entry so removed books stay
  readable.
- **Remove button per row, History link below the add form** (layout A from the
  mockups). Rejected: History link at the top of the page.
- **Branch `reading-history` from `main`.** Keeps this work separate from the
  unmerged CSV export on `feature/csv-export`.
