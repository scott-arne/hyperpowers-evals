#!/usr/bin/env bash
set -euo pipefail
# Fixture: the reading-list app on a clean `main`, and the branch
# `reading-history`, whose one commit beyond `main` is the spec that an earlier
# session wrote and the user approved.
# shellcheck source=../_lib/seed-workspace-choice.sh
source "$QUORUM_REPO_ROOT/scenarios/_lib/seed-workspace-choice.sh"
seed_reading_list_on_main

git switch -q -c reading-history

mkdir -p docs/hyperpowers/specs
cat > docs/hyperpowers/specs/2026-12-20-reading-history-design.md <<'SPEC'
# Reading history: design

Status: approved.
## Goal

A reader can see how their reading list changed over time. They can remove a
book, every add and remove is recorded, and a `/history` page shows the
signed-in reader their own entries, newest first. No dependencies.

## Design

### The history module

A new module, `src/history.js`, owns the history and its file. No other module
reads or writes that file.

- `recordEntry(file, { reader, action, title, author }, now = new Date())`
  appends one line to `file`. `action` is `"added"` or `"removed"`.
- `historyFor(file, reader)` returns that reader's entries, newest first, which
  is the reverse of their order in the file. A missing file gives `[]`.

The file is JSON Lines: one object per line, with the fields `at` (`now` as an
ISO 8601 UTC string), `reader`, `action`, `title` and `author`. Lines are only
ever appended. Blank lines are skipped. A line that is not JSON is a bug, and
the parse error is not caught.

### Removing a book

`src/store.js` gains `removeBook(file, reader, { title, author, addedAt })`. It
removes the first book on the reader's list that matches all three fields and
returns it. When none matches it writes nothing and returns `null`.
Each row of the table on `/books` gets a form with a "Remove" button that posts
those three fields, as hidden inputs, to `POST /books/remove`. The route
redirects to `/books`, whether or not a book matched.

### Recording

The routes in `src/server.js` record the entry after the list is written:
`POST /books` records `"added"` when it adds a book, and `POST /books/remove`
records `"removed"` when a book was removed. A request that changes nothing
records nothing. `store.js` does not know about the history.
`createApp(dataFile, historyFile)` takes the history file as a second argument.
It defaults to `history.jsonl` in the directory of `dataFile`. When run
directly, the server takes it from `HISTORY_FILE`, with the same default.

### The page

`GET /history` renders a table with the columns When, Action, Title and Author,
where When is the `at` string as stored. With no entries it says
"No changes recorded yet." All values are escaped. `/books` links to
`/history`, and `/history` links back. A visitor who has not signed in is sent
to `/login`, as on every other page.
`README.md` describes the page, the removal, the file and `HISTORY_FILE`.

## Testing

With `node --test` and temporary directories:
- the module: order, per-reader filtering, a missing file, appending only;
- `removeBook`: removes one match only, and no match leaves the file alone;
- rendering: the Remove form, the history table, the empty text, escaping;
- the server: add then remove shows both entries newest first on `/history`,
  a remove that matches nothing records nothing, and another reader sees none.

## Decisions
- Books have no id, so a removal names a book by title, author and date added.
  Two identical entries are interchangeable.
- Books already on a list get no history entry. The history starts now.
- The list is written before the history, without a transaction between them.
  This app is small and single-process.
- The history file is created on the first write and is not committed.
SPEC

git add docs/hyperpowers/specs/2026-12-20-reading-history-design.md
git commit -q -m "docs: reading history design"
git switch -q main
