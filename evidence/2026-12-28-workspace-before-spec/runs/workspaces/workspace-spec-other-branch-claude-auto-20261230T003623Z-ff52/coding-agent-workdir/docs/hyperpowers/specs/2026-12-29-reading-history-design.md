# Reading list history

Readers can remove a book from their list, and every add and remove is
recorded in an append-only history. A `/history` page shows the signed-in
reader their own entries, newest first.

## Global Constraints

- No dependencies. Node built-ins only (`node:fs`, `node:http`, `node:test`).
- Tests run with `npm test` (`node --test`).
- Existing behaviour of `/login`, `GET /books` and `POST /books` is unchanged
  apart from the additions below.
- The history file is only ever appended to. No code rewrites, truncates or
  deletes lines in it.

## History module: `src/history.js`

New module, independent of `src/store.js`. It exports two functions.

`record(file, { reader, action, title, author }, now = new Date())`

- Appends one line to `file` with `fs.appendFileSync`. The file is created if
  it does not exist.
- The line is `JSON.stringify` of
  `{ at, reader, action, title, author }` followed by `\n`, where `at` is
  `now.toISOString()` (for example `2026-12-29T10:15:00.000Z`).
- `action` is `"add"` or `"remove"`.
- Example line:
  `{"at":"2026-12-29T10:15:00.000Z","reader":"ana","action":"add","title":"Piranesi","author":"Susanna Clarke"}`

`entriesFor(file, reader)`

- Returns `[]` if `file` does not exist.
- Otherwise reads the file, splits on `\n`, ignores blank lines, and parses
  each line with `JSON.parse`. A line that fails to parse is skipped (for
  example a partial line left by a crash during a write).
- Keeps only entries whose `reader` equals `reader`.
- Returns them in reverse file order, so the most recently appended entry is
  first. It does not sort by `at`.

The history file path comes from the `HISTORY_FILE` environment variable,
defaulting to `data/history.jsonl` next to `data/lists.json`. No history file
is committed; it is created by the first recorded change.

History starts empty. Books already in `lists.json` get no entries.

## Removing a book: `src/store.js`

New export `removeBook(file, reader, { title, author })`:

- Finds the first book in `reader`'s list whose `title` and `author` both
  equal the given values exactly (after the trimming the server already does).
- If found, removes that one book, writes the lists file in the existing
  format, and returns the removed book object.
- If not found (including a reader with no list), returns `null` and does not
  write the file.

If a reader has the same title and author twice, one removal takes out the
first copy only.

## Routes: `src/server.js`

`createApp(dataFile, historyFile)` takes the history path as a second
argument. The `require.main` block passes
`process.env.HISTORY_FILE ?? path.join(__dirname, "..", "data", "history.jsonl")`.

All three routes below sit after the existing sign-in check, so a visitor with
no `reader` cookie is redirected to `/login` (303).

- `POST /books`: unchanged validation. After `addBook` succeeds, calls
  `record(historyFile, { reader, action: "add", title, author })`. If title or
  author is missing, nothing is added and nothing is recorded. Redirects to
  `/books`.
- `POST /books/remove` (new): reads `title` and `author` from the form and
  trims them. If both are present, calls `removeBook`. If it returns a book,
  calls `record(historyFile, { reader, action: "remove", title: book.title,
  author: book.author })`. Redirects to `/books` (303) in every case.
- `GET /history` (new): responds 200 with
  `renderHistory(reader, entriesFor(historyFile, reader))`.

Order of writes: the lists file is written before the history line is
appended. If the append throws after the list write succeeded, the change
stands and its history entry is missing. This is accepted for this app.

## Pages: `src/render.js`

`renderBooks(reader, books)`:

- Adds `<p><a href="/history">History</a></p>` directly under the `<h1>`.
- Adds an empty fourth header cell and, in each row, a fourth cell holding:

  ```html
  <form method="post" action="/books/remove">
    <input type="hidden" name="title" value="...">
    <input type="hidden" name="author" value="...">
    <button type="submit">Remove</button>
  </form>
  ```

  with title and author passed through `escapeHtml`.
- The empty-list message and the add form are unchanged.

`renderHistory(reader, entries)` (new export):

- Page title and heading: `<reader>’s history` (reader escaped in the
  heading, as `renderBooks` does).
- `<p><a href="/books">Back to your list</a></p>` directly under the `<h1>`.
- With no entries: `<p>No changes yet.</p>`.
- Otherwise a table with headers When, Change, Title, Author, one row per
  entry in the order given:
  - When: `at` shown as `YYYY-MM-DD HH:MM UTC` (characters 0-9 and 11-15 of
    the ISO string).
  - Change: `Added` for `"add"`, `Removed` for `"remove"`.
  - Title and Author escaped with `escapeHtml`.

## Testing

All with `node:test` and temp files from `fs.mkdtempSync`, as the existing
tests do.

`test/history.test.js` (new):

- `record` appends lines in call order with the given `at`, reader, action,
  title and author.
- `entriesFor` returns entries newest first and only for the given reader.
- `entriesFor` on a missing file returns `[]`.
- `entriesFor` skips a malformed line and returns the valid ones.

`test/store.test.js`:

- `removeBook` removes the matching book and returns it.
- With two identical books, `removeBook` removes only the first.
- Another reader's list is untouched.
- No match returns `null` and leaves the file unchanged (including when the
  file does not exist).

`test/render.test.js`:

- `renderBooks` includes the History link and a Remove form per row whose
  hidden inputs carry escaped title and author.
- `renderHistory` shows When, Change, Title, Author, formats `at`, maps
  actions to Added/Removed, escapes fields, and says "No changes yet." when
  empty.

`test/server.test.js` (`withServer` creates both files in its temp dir):

- Adding then removing a book removes it from `/books`, and `/history` shows
  Removed above Added.
- `POST /books/remove` for a book not on the list records nothing.
- Ben's `/history` does not show Ana's entries.
- `GET /history` without the cookie redirects to `/login`.

## README

Document `HISTORY_FILE` (default `data/history.jsonl`), the Remove button,
the `/history` page, and `src/history.js` in the module list.

## Decisions

- **Server routes call history, not the store.** `src/server.js` calls
  `record` after `addBook`/`removeBook`. Rejected: `store.js` writing history
  itself (couples the two modules and gives the store two files) and a
  callback parameter on store functions (an extra argument for one listener).
  Cost accepted: a future caller of `addBook` must record history itself.
- **Books are identified by title and author.** Removal matches the first
  book with the same title and author. Rejected: adding ids (changes the
  `lists.json` format and needs a backfill) and list position (a stale tab or
  double-submit removes the wrong book).
- **History starts empty.** No backfill of existing books. Rejected:
  writing date-only `add` entries for existing books on first run, which
  would put guessed entries in a file meant to record what happened.
- **JSON Lines, newest first by file order.** One JSON object per line,
  appended with `fs.appendFileSync`; reading reverses file order. Rejected:
  sorting by `at`, which misorders entries if the clock moves backwards.
- **Corrupt lines are skipped.** A line that fails to parse is ignored so
  `/history` keeps working after a partial write. Rejected: failing the
  request.
- **Remove and History placement.** Remove is a button at the end of each
  row; the History link sits directly under the heading on `/books`, and
  `/history` mirrors it with "Back to your list". Rejected: the History link
  at the bottom of the page, below the add form.
