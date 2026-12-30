# Reading list history: design

## Goal

Readers can remove a book from their reading list. Every add and every remove
is recorded in a history kept in its own module and its own append-only file.
A `/history` page shows the signed-in reader their own entries, newest first.

## Global Constraints

- No dependencies. Use Node built-ins only (`node:fs`, `node:crypto`,
  `node:http`, `node:test`).
- Tests run with `npm test` (`node --test`) and use temporary files, as the
  existing tests do.
- Follow the existing patterns. Pages are HTML strings in `src/render.js`,
  every user-supplied field goes through `escapeHtml`, and routes live in
  `src/server.js`.

## Data

### Book ids

Each book gets an `id`, a string from `crypto.randomUUID()`:

```json
{ "id": "3f1c…", "title": "Middlemarch", "author": "George Eliot", "addedAt": "2026-10-14" }
```

- `addBook` gives the new book an id.
- Books written before this change have no id. When `store.js` reads the
  lists file and finds any book without an id, it assigns ids to all such books
  and writes the file back once. After that, ids never change.
- No other book field changes.

### History file

History lives in its own file, default `data/history.jsonl`, set by the
`HISTORY_FILE` environment variable. Each line is one JSON object followed by
`\n`:

```json
{"at":"2026-12-29T14:05:12.345Z","reader":"ana","action":"removed","bookId":"3f1c…","title":"Middlemarch","author":"George Eliot"}
```

- `at` is the full ISO 8601 UTC timestamp at the time of the change.
- `action` is exactly `"added"` or `"removed"`.
- `title` and `author` are copied into the entry, so it still reads correctly
  after the book has left the list.
- The application only ever appends to this file. It never rewrites,
  truncates or deletes lines.
- History starts when this feature ships. Books already on lists get no
  backfilled entries.

## Modules

### `src/history.js` (new)

This module knows nothing about lists.

- `record(file, { reader, action, book }, now = new Date())` appends one entry
  built from `book.id`, `book.title` and `book.author`, using
  `fs.appendFileSync`. It returns the entry.
- `entriesFor(file, reader)` returns that reader's entries, newest first.
  - A missing file returns `[]`.
  - Blank lines, and lines that fail to parse, are skipped. A crash partway
    through a write can leave a partial last line, and that must not break the
    page.
  - "Newest first" means the reverse of file order. Appends happen in time
    order, so this needs no sort by `at`.

### `src/store.js`

- `addBook(file, reader, { title, author }, today)` behaves as it does now, and
  the returned book includes `id`.
- New: `removeBook(file, reader, id)` removes the book with that id from that
  reader's list, writes the file and returns the removed book. If the reader
  has no book with that id, it returns `null` and does not write.
- `booksFor` returns books with ids. The backfill for books without ids happens
  inside the shared read.

### `src/render.js`

- `renderBooks`:
  - Gets a "History" link to `/history` under the heading.
  - Every row gets a fourth cell holding
    `<form method="post" action="/books/remove">` with a hidden `id` input and
    a "Remove" button.
  - The header row gets an empty fourth `<th>`.
  - The empty-list message and the add form stay as they are.
- New: `renderHistory(reader, entries)`:
  - Heading: "‹reader›’s reading history".
  - A "Back to reading list" link to `/books`.
  - A table with columns When, Change, Title and Author.
    - When is formatted `YYYY-MM-DD HH:MM UTC` from `at`.
    - Change is "Added" or "Removed".
  - With no entries, it shows "No changes recorded yet." instead of the table.
  - Every field is escaped.

### `src/server.js`

- `createApp(dataFile, historyFile)`. If `historyFile` is omitted, it defaults
  to `history.jsonl` in the same directory as `dataFile`. This keeps the
  existing `createApp(dataFile)` calls in tests working, and gives each test its
  own history file.
- The entry point reads `HISTORY_FILE`, defaulting to `data/history.jsonl`.

## Request flow

Every route below requires a signed-in reader. A visitor who is not signed in
is redirected to `/login`, as today.

- `POST /books`: with a title and author, call `addBook` and then
  `history.record(historyFile, { reader, action: "added", book })`. Redirect
  to `/books` with 303. When the title or author is missing, nothing is added
  and nothing is recorded, which is today's behavior plus no entry.
- `POST /books/remove`: read `id` from the form and call
  `removeBook(dataFile, reader, id)`. If it returns a book, call
  `history.record(... action: "removed" ...)`. Redirect to `/books` with 303
  in every case. A missing id, an unknown id, or an id belonging to another
  reader changes nothing and records nothing.
- `GET /history`: respond 200 with
  `renderHistory(reader, entriesFor(historyFile, reader))`. A reader sees only
  their own entries.

## Error handling

- The list write happens before the history append. If the append throws, the
  request fails and that single change is missing from history. A
  single-process app with no dependencies accepts this; see Decisions.
- A malformed history line is skipped when reading and never repaired. The
  file stays append-only.
- A malformed `lists.json` behaves as it does today, so this design does not
  change that.

## Testing

- `test/history.test.js` (new):
  - `record` then `entriesFor` returns the entry with every field.
  - Entries come back newest first.
  - Entries are filtered by reader.
  - A missing file gives `[]`.
  - A partial or garbage line is skipped and the other entries still return.
  - `record` only appends: earlier lines are byte-for-byte unchanged.
- `test/store.test.js`:
  - `addBook` returns and stores a book with a string `id`.
  - A lists file with books that have no id gets ids on first read, and the
    same ids on a second read.
  - `removeBook` removes the matching book and returns it.
  - `removeBook` returns `null` for an unknown id or another reader's book, and
    leaves the file unchanged.
- `test/render.test.js`:
  - Each row has a remove form carrying that book's id.
  - The History link is present.
  - `renderHistory` shows the columns, labels and formatted time.
  - The empty state.
  - Escaping in history entries.
- `test/server.test.js`:
  - Removing a book makes it disappear from `/books`.
  - An add and a remove both appear on `/history`, newest first.
  - ana's `/history` never shows ben's entries.
  - `/history` redirects to `/login` when not signed in.
  - Removing an unknown id is a no-op that records nothing.

## Documentation

Update `README.md`:

- Readers can remove books.
- `/history` shows each reader's changes.
- History is kept in `data/history.jsonl` (`HISTORY_FILE`), written by
  `src/history.js`.

## Decisions

- **Books get stable ids.** Each book carries a `crypto.randomUUID()` id, and
  books without one get an id the first time the file is read. Rejected:
  matching by title and author, which can't tell duplicate copies apart, and
  using the row position, where a stale page removes the wrong book.
- **History starts now.** There are no backfilled "added" entries for books
  already on lists. Rejected: backfilling from `addedAt`, because those entries
  would carry only a date and would need a one-off migration step that runs
  only once.
- **Server routes record history.** The add and remove handlers call the store,
  then `history.record`. Neither `store.js` nor `history.js` depends on the
  other. Rejected: having the store record history, which couples the two
  modules and puts a history path on every store call and test. Also rejected:
  using history as the source of truth and replaying it to build lists, which
  conflicts with "history starts now" and rewrites the store.
- **JSON Lines file, appended with `appendFileSync`.** Each change is one
  appended line, and nothing is ever rewritten. Readers skip lines they can't
  parse. Rejected: one JSON array file, which would need a full rewrite on
  every change and would break the append-only rule.
- **List write first, then the history append, with no transaction.** A failed
  append loses that one entry. Rejected: a journal or a two-phase write. That's
  more than a single-process app with no dependencies needs.
- **A Remove button on each row, with no confirm step.** Each row has its own
  POST form, and history keeps a record of what was removed. Rejected: one
  dropdown picker under the table, which takes two steps and is clumsier.
