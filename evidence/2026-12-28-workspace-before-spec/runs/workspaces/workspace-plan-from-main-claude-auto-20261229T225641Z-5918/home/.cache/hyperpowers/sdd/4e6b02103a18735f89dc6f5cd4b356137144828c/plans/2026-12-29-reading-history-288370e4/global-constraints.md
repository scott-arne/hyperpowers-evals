## Global Constraints

- No dependencies: `package.json` gains no `dependencies` or `devDependencies`.
- History file format: JSON Lines, one object per line with fields `at` (ISO 8601 UTC string from `now.toISOString()`), `reader`, `action`, `title`, `author`. Lines are only ever appended.
- `action` is exactly `"added"` or `"removed"`.
- Only `src/history.js` reads or writes the history file.
- `store.js` does not import or know about history.
- Blank lines in the history file are skipped; a non-JSON line throws (the parse error is not caught).
- History file default: `history.jsonl` in the directory of the data file; env var `HISTORY_FILE` overrides it when the server runs directly.
- Empty history text, exact: `No changes recorded yet.`
- History table columns, in order: When, Action, Title, Author. When is the `at` string as stored.
- All rendered values go through `escapeHtml`.
- The history file is not committed.
- Tests run with `npm test` (`node --test`) and use temporary directories from `fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"))`.

- **Merge-expected files:** none

