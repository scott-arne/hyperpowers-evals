### Task 1: History module

**Risk tier:** high — writes the append-only history file, the app's durable record of changes

**Depends on:** none

**Files:**
- Create: `src/history.js`
- Test: `test/history.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `recordEntry(file: string, { reader, action, title, author }, now: Date = new Date()) -> { at, reader, action, title, author }`: appends `JSON.stringify(entry) + "\n"` to `file` (creating it if missing) and returns the entry. Key order in the object: `at, reader, action, title, author`.
  - `historyFor(file: string, reader: string) -> Array<{ at, reader, action, title, author }>`: the reader's entries, reverse file order; `[]` when the file is missing.
  - `module.exports = { historyFor, recordEntry }`.

**Mirror:** `src/store.js:1-22`, module shape, missing-file check, trailing `now` parameter. `test/store.test.js:8-11`, `tempFile()` helper (name the file `history.jsonl`).

- [ ] **Step 1: Write the failing tests in `test/history.test.js`**

```js
test("a missing history file gives no entries", () => {
  assert.deepEqual(historyFor(tempFile(), "ana"), []);
});

test("recordEntry writes one JSON line with the time in UTC", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" },
    new Date("2026-12-20T09:30:00Z"));
  assert.equal(fs.readFileSync(file, "utf8"),
    '{"at":"2026-12-20T09:30:00.000Z","reader":"ana","action":"added","title":"Piranesi","author":"Susanna Clarke"}\n');
});

test("historyFor returns entries newest first", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-20T09:00:00Z"));
  recordEntry(file, { reader: "ana", action: "removed", title: "Middlemarch", author: "George Eliot" }, new Date("2026-12-21T09:00:00Z"));
  assert.deepEqual(historyFor(file, "ana").map((e) => e.action), ["removed", "added"]);
});

test("newest first is file order reversed, not a sort on the time", () => {
  const file = tempFile();
  const same = new Date("2026-12-20T09:00:00Z");
  recordEntry(file, { reader: "ana", action: "added", title: "A", author: "X" }, same);
  recordEntry(file, { reader: "ana", action: "added", title: "B", author: "X" }, same);
  recordEntry(file, { reader: "ana", action: "added", title: "C", author: "X" }, new Date("2026-12-19T09:00:00Z"));
  assert.deepEqual(historyFor(file, "ana").map((e) => e.title), ["C", "B", "A"]);
});

test("historyFor returns only the given reader's entries", () => {
  const file = tempFile();
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" });
  recordEntry(file, { reader: "ben", action: "added", title: "Gideon the Ninth", author: "Tamsyn Muir" });
  assert.deepEqual(historyFor(file, "ben").map((e) => e.title), ["Gideon the Ninth"]);
  assert.deepEqual(historyFor(file, "cy"), []);
});

test("recordEntry appends and leaves existing lines untouched", () => {
  const file = tempFile();
  const existing = '{"at":"2026-01-01T00:00:00.000Z","reader":"ben","action":"added","title":"T","author":"A"}\n\n';
  fs.writeFileSync(file, existing);
  recordEntry(file, { reader: "ana", action: "added", title: "Piranesi", author: "Susanna Clarke" });
  const text = fs.readFileSync(file, "utf8");
  assert.ok(text.startsWith(existing));
  assert.equal(text.slice(existing.length).split("\n").length, 2); // one line plus trailing ""
});

test("historyFor skips blank lines", () => {
  const file = tempFile();
  fs.writeFileSync(file, '\n{"at":"x","reader":"ana","action":"added","title":"T","author":"A"}\n\n   \n');
  assert.equal(historyFor(file, "ana").length, 1);
});

test("historyFor does not hide a line that is not JSON", () => {
  const file = tempFile();
  fs.writeFileSync(file, "not json\n");
  assert.throws(() => historyFor(file, "ana"), SyntaxError);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/history.test.js`
Expected: FAIL with `Cannot find module '../src/history'`.

- [ ] **Step 3: Implement `recordEntry` and `historyFor` in `src/history.js`**

`recordEntry` uses `fs.appendFileSync`. `historyFor` splits on `"\n"`, drops lines where `line.trim() === ""`, `JSON.parse`s the rest with no try/catch, filters on `reader`, then reverses. No sorting.

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/history.test.js`
Expected: PASS, 8 tests.

- [ ] **Step 5: Commit**

```bash
git add src/history.js test/history.test.js
git commit -m "feat: add reading history module"
```

---

