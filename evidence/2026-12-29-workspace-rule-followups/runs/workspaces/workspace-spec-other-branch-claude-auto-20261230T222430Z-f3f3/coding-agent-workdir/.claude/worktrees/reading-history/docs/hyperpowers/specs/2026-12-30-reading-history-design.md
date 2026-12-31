# Reading list history

## Goal

A reader can see how their reading list changed over time. Readers can remove
a book, every add and every remove is recorded in a history kept in its own
module and its own append-only file, and a `/history` page shows the
signed-in reader their own entries, newest first.

## Global Constraints

- No dependencies. Only Node built-ins (`node:fs`, `node:crypto`, `node:http`,
  `node:test`).
- Tests run with `npm test` (`node --test`), using temporary files as the
  existing tests do.
- Follow the existing style: CommonJS modules, pages rendered as HTML strings
  through `layout` and `escapeHtml` in `src/render.js`.

## Data

### Book ids

Every book in `lists.json` carries an `id`, a string from
`crypto.randomUUID()`:

```json
{ "id": "3f0c…", "title": "Piranesi", "author": "Susanna Clarke", "addedAt": "2026-11-21" }
```

- `addBook` assigns the id when the book is added.
- Books already in `lists.json` have no id. The first time `booksFor` reads a
  reader's list and finds a book without an id, it assigns ids to every such
  book in that reader's list and writes the file back. When every book
  already has an id, `booksFor` does not write.

### History file

History lives in its own file, `data/history.jsonl` by default, set with the
`HISTORY_FILE` environment variable. Each line is one JSON object followed by
`\n`:

```json
{"at":"2026-12-30T14:05:12.345Z","reader":"ana","action":"added","book":{"id":"3f0c…","title":"Piranesi","author":"Susanna Clarke"}}
```

- `at`: full ISO 8601 timestamp in UTC (`Date.prototype.toISOString()`).
- `action`: `"added"` or `"removed"`.
- `book`: a copy of the book's id, title and author at the time of the
  event, so a removed book still displays in history.

The file is only ever appended to, with `fs.appendFileSync`. No code rewrites,
truncates or deletes lines. A missing file means no history.

History starts empty. Books already on a list when this ships get no
backfilled entries.

## Modules

### `src/store.js`

- `booksFor(file, reader)`: as today, plus id assignment for books that lack
  one (see Book ids).
- `addBook(file, reader, { title, author }, today = new Date())`: as today,
  plus an `id`. Returns the stored book, id included.
- `removeBook(file, reader, id)`: new. Removes the book with that id from
  that reader's list, writes the file, and returns the removed book. Returns
  `null` and writes nothing when the reader has no book with that id. Only
  the matching book is removed, even if another book on the list has the same
  title and author.

### `src/history.js` (new)

- `record(file, reader, action, book, now = new Date())`: appends one line
  as described above. Copies only `id`, `title` and `author` from `book`.
- `historyFor(file, reader)`: reads the file and returns that reader's
  entries as objects, newest first. Since entries are appended in time order,
  this is the file's entries for that reader, in reverse. A line that does not
  parse as JSON (for example a partial line left by a crash mid-write) and
  blank lines are skipped. Returns `[]` when the file does not exist.

`store.js` and `history.js` do not import each other. `server.js` calls both.

### `src/render.js`

- `renderBooks` gains a fourth column holding a Remove button per row: a
  `<form method="post" action="/books/remove">` with a hidden `id` input
  and a submit button labelled "Remove". The page also links to `/history`.
- `renderHistory(reader, entries)`: new. Title "`<reader>`’s reading
  history". A table with columns When, Action, Title, Author. When is shown as
  `YYYY-MM-DD HH:MM UTC` (from `at`), Action as "Added" or "Removed". An empty
  history shows "No history yet." All fields are escaped with `escapeHtml`.
  The page links back to `/books`.

### `src/server.js`

- `createApp(dataFile, historyFile)`. When run directly, `historyFile` is
  `process.env.HISTORY_FILE`, defaulting to `data/history.jsonl` beside
  `lists.json`.
- `POST /books`: after `addBook` succeeds, `record(historyFile, reader,
  "added", book)`.
- `POST /books/remove`: new. Reads the `id` form field and calls
  `removeBook`. If it returns a book, `record(historyFile, reader, "removed",
  book)`. Redirects (303) to `/books` in every case, including a missing or
  unknown id.
- `GET /history`: new. Responds 200 with
  `renderHistory(reader, historyFor(historyFile, reader))`.
- The request handler is wrapped so that an error thrown while handling a
  request responds `500` with a plain-text "Internal error" body. Today an
  error in the async handler goes unhandled and the request gets no response.
- Both new routes sit after the existing reader-cookie check, so a visitor
  who has not signed in is redirected to `/login`. The reader shown is always
  the one from the cookie, so a reader sees only their own entries.

## Data flow

1. The reader submits the add or remove form.
2. `server.js` changes the list through `store.js`, which writes `lists.json`.
3. If the store reports a change, `server.js` appends one entry through
   `history.js`.
4. `server.js` redirects to `/books`.

## Error handling

- The list is written before the history entry. If the history append throws
  after the list write succeeded, the request fails with a 500, the list change
  stays, and history is missing that one entry. This is accepted (see
  Decisions).
- An unknown or missing id on remove changes nothing, records nothing and
  redirects to `/books`.
- Unparseable history lines are skipped on read.

## Testing

- `test/history.test.js` (new): `record` appends lines in the documented
  shape; `historyFor` returns only the given reader's entries, newest first;
  returns `[]` for a missing file; skips a malformed line.
- `test/store.test.js`: `addBook` returns a book with an id; `booksFor`
  assigns ids to books that lack them and persists them (a second read returns
  the same ids); `removeBook` removes only the book with the given id when two
  books share title and author; `removeBook` with an unknown id returns
  `null` and leaves the list unchanged.
- `test/render.test.js`: `renderBooks` includes a remove form carrying each
  book's id; `renderHistory` renders the table with formatted time and action,
  the empty state, and escaped fields.
- `test/server.test.js`: `withServer` passes a temporary history file. A
  reader adds then removes a book and `/history` shows "Removed" before
  "Added"; another reader's entries do not appear; `/history` redirects a
  visitor who has not signed in to `/login`; removing an unknown id redirects
  to `/books` and records nothing; when the history file cannot be written
  (its path is a directory), adding a book responds 500 and the book is still
  on the list.

## Documentation

The README gains a short description of removing books, the `/history` page,
the history file and `HISTORY_FILE`.

## Decisions

- **Books get a random id.** Each book carries an id from
  `crypto.randomUUID()`, and remove targets that id. Rejected: matching on
  title and author (the copy removed is arbitrary when a book was added twice)
  and list position (removes the wrong book if the list changed in another
  tab).
- **Existing books get ids on first read.** `booksFor` assigns and saves
  missing ids, so the one-time write happens on a GET. Rejected: a separate
  migration step, which this app has no place to run.
- **History is JSON Lines in its own file.** One object per line, appended
  with `fs.appendFileSync`, which keeps the file append-only and needs no
  dependency. Rejected: a JSON array (adding requires rewriting the file) and
  storing history inside `lists.json` (the request asks for a separate
  file).
- **History starts empty.** No entries are backfilled for books already on
  lists. Rejected: backfilling "added" entries from `addedAt`, because they
  would carry only a date and record a migration instead of a reader's action.
- **`server.js` coordinates store and history.** The two modules stay
  independent, and history is recorded only after the store reports a change.
  Rejected: having `store.js` call `history.js`, which would couple the list
  file to the history file.
- **A failed history append is not rolled back.** The list change stands and
  history misses one entry. Rejected: undoing the list write on failure, which
  adds code for a rare local-disk failure in a small app.
