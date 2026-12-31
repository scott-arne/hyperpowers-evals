# Reading list history

Readers can remove a book from their list. Every add and remove is recorded in
an append-only history file owned by a new module, and a `/history` page shows
the signed-in reader their own entries, newest first.

## Global Constraints

- No dependencies. Node built-ins only (`node:fs`, `node:crypto`, `node:http`).
- Tests run with `npm test` (`node --test`).
- Follow the existing structure: data access in `src/store.js`, HTML strings in
  `src/render.js`, routing in `src/server.js`. History lives in its own module,
  `src/history.js`.
- All reader-supplied text in HTML goes through `escapeHtml`.

## Data

### Book IDs

Each book gets an `id` string from `crypto.randomUUID()` when it is added.

Books written before this change have no `id`. When `store.js` reads the lists
file and finds any book without an `id`, it assigns one to each such book and
writes the file back once. After that the IDs are stable: later reads find
every book already has one and do not write.

### History file

`data/history.jsonl` by default. One JSON object per line, newline-terminated,
in the order the changes happened:

```json
{"at":"2026-12-30T23:15:02.123Z","reader":"ana","action":"removed","bookId":"3f1c…","title":"Piranesi","author":"Susanna Clarke"}
```

- `at`: full ISO 8601 timestamp (`Date#toISOString()`).
- `action`: `"added"` or `"removed"`.
- `title` and `author` are copied in so an entry stays readable after the book
  has left the list.

The file is only ever appended to. No code path rewrites or truncates it.

History starts empty. Books already in `lists.json` get no backfilled entries.

## Modules

### `src/store.js`

- `booksFor(file, reader)`: unchanged signature. Returned books carry `id`.
- `addBook(file, reader, { title, author }, today = new Date())`: as today, and
  the stored and returned book also has `id`.
- `removeBook(file, reader, id)` (new): removes the book with that `id` from the
  reader's list, writes the file, and returns the removed book. Returns `null`
  and writes nothing when the reader has no book with that `id`.
- The ID backfill described under Data happens inside the shared read path, so
  every exported function sees books with IDs.

### `src/history.js` (new)

- `recordChange(file, { reader, action, book }, now = new Date())`: appends one
  line built from `now.toISOString()`, `reader`, `action`, `book.id`,
  `book.title` and `book.author`, using `fs.appendFileSync`. Creates the file if
  it does not exist. Returns the entry.
- `historyFor(file, reader)`: returns that reader's entries, newest first.
  - A missing file returns `[]`.
  - Order comes from reversing file order. The file is already chronological,
    so two entries with the same timestamp keep their true order.
  - A line that is empty or does not parse as JSON is skipped. This covers a
    partly written last line left by a crash mid-append.

### `src/render.js`

- `renderBooks(reader, books)`:
  - A History link (`<a href="/history">History</a>`) in a paragraph directly
    under the `<h1>`.
  - The table gets a fourth, unlabeled column. Each row's cell holds a form,
    `method="post" action="/books/remove"`, with a hidden `id` input carrying
    the book's `id` (escaped) and a button labeled "Remove".
  - The empty-list message and the add form are unchanged.
- `renderHistory(reader, entries)` (new):
  - Title and heading: "`<reader>`’s reading history".
  - A link back to the list (`<a href="/books">Back to your list</a>`).
  - With entries: a table with columns When, Change, Title, Author. When is the
    `at` value. Change is "Added" or "Removed". Rows appear in the order given.
  - With no entries: "No changes recorded yet."
  - All fields escaped.

### `src/server.js`

- `createApp(dataFile, historyFile)`. When `historyFile` is omitted it defaults
  to `history.jsonl` in the same directory as `dataFile`, so existing callers
  and tests keep working.
- At startup, `HISTORY_FILE` sets the history file. The default is
  `data/history.jsonl`.

## Routes

All routes below require sign-in and redirect to `/login` without it, like
`/books` today.

- `POST /books`: when title and author are present, `addBook`, then
  `recordChange` with `action: "added"`, then a 303 redirect to `/books`. When
  either is missing, nothing is written or recorded (as today).
- `POST /books/remove`: reads form field `id`. When `removeBook` returns a book,
  `recordChange` with `action: "removed"`. Either way, a 303 redirect to
  `/books`. An `id` that matches nothing (missing, or already removed in another
  tab) records nothing.
- `GET /history`: 200 with `renderHistory(reader, historyFor(historyFile, reader))`.
  A reader sees only entries whose `reader` equals their own name.

## Error Handling

The list is written first and history second.

- If the list write throws, nothing is appended. The server responds 500 with
  a plain-text message that the change could not be saved.
- If the list write succeeds and the history append throws, the list keeps the
  change and history is missing that entry. The server responds 500 with a
  plain-text message that the list was updated but the change could not be
  recorded in history.
- The add and remove handlers wrap their writes in `try/catch` so a thrown
  error produces that response. Today an exception there would be an unhandled
  rejection inside the request handler.

Concurrency: the server is a single Node process and every write uses
synchronous `fs` calls, so two requests cannot interleave inside one write.

## Testing

`test/store.test.js`:
- A new book has a string `id`, and two books get different IDs.
- A lists file whose books lack `id` gets IDs on first read. The IDs are the
  same on a second read.
- `removeBook` removes the matching book, leaves the others, and returns it.
- `removeBook` with an unknown ID returns `null` and leaves the list unchanged.

`test/history.test.js` (new):
- `historyFor` on a missing file returns `[]`.
- `recordChange` appends: after two calls the file has two lines, and the first
  line is byte-for-byte unchanged by the second call.
- Entries are kept per reader.
- `historyFor` returns entries newest first, including two entries with the
  same timestamp.
- A partly written last line is skipped and the earlier entries are returned.

`test/render.test.js`:
- `renderBooks` includes the History link and a Remove form per row carrying the
  book's `id`.
- `renderHistory` shows When, Change, Title, Author, the empty message, and
  escapes fields.

`test/server.test.js`:
- Add a book, remove it, then `/history` shows "Removed" above "Added" for it,
  and `/books` no longer lists it.
- ana's `/history` does not show ben's entries.
- `POST /books/remove` with an unknown `id` redirects to `/books` and records
  nothing.
- `/history` redirects a visitor who has not signed in to `/login`.

## Documentation

`README.md` gains the remove action, the `/history` route, and the
`HISTORY_FILE` setting.

## Decisions

- **Two stores, list written first.** `lists.json` stays the record of current
  lists and `history.jsonl` records changes, written by `server.js` in that
  order. Rejected: making history the only record and rebuilding lists by
  replaying it. That rewrites `store.js`, forces made-up "added" entries for
  existing books, and replays the whole file on every page load. Accepted cost:
  the two writes are not atomic, so a failed append leaves a change out of
  history.
- **Books get IDs.** A remove request names the book by `id`, and existing books
  get IDs on first read. Rejected: list position, which removes the wrong book
  when the list changed since the page was rendered, and title plus author,
  which cannot tell duplicate copies apart.
- **History starts empty.** Existing books get no backfilled entries. Rejected:
  backfilling from `addedAt`, which would invent entries with a date and no time
  in a log meant to hold only what happened.
- **JSON Lines with `appendFileSync`.** One object per line keeps appends from
  touching earlier lines, and a torn last line can be skipped on read.
- **Newest first by file order.** Reversing the file keeps true order for
  entries with equal timestamps, where sorting by `at` would not.
- **History link under the heading.** Readers see it without scrolling past a
  long list. Rejected: a link at the bottom of the page.
