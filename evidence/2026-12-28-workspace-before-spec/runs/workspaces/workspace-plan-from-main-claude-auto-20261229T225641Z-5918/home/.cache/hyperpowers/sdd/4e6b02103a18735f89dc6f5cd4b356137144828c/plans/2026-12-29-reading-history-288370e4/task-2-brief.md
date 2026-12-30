### Task 2: `removeBook` in the store

**Risk tier:** standard — deletes data from the lists file

**Depends on:** none

**Files:**
- Modify: `src/store.js:14-22`
- Test: `test/store.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `removeBook(file: string, reader: string, { title, author, addedAt }) -> { title, author, addedAt } | null`, exported alongside `addBook` and `booksFor`. Removes the first book on `reader`'s list whose three fields all equal (`===`) the given ones and returns it. When none matches (including a missing file, an unknown reader, or a field that is `null`), it writes nothing and returns `null`.

**Mirror:** `src/store.js:14-20`, read with `readLists`, write in the same format as `addBook`.

- [ ] **Step 1: Write the failing tests in `test/store.test.js`**

```js
test("removeBook removes only the first matching book and returns it", () => {
  const file = tempFile();
  const day = new Date("2026-10-14T09:00:00Z");
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, day);
  addBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke" }, day);
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, day);
  const removed = removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(removed, { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(booksFor(file, "ana").map((b) => b.title), ["Piranesi", "Middlemarch"]);
});

test("removeBook needs all three fields to match", () => {
  const file = tempFile();
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, new Date("2026-10-14T09:00:00Z"));
  assert.equal(removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-15" }), null);
  assert.equal(booksFor(file, "ana").length, 1);
});

test("removeBook with no match leaves the file alone", () => {
  const file = tempFile();
  const compact = '{"ana":[{"title":"Middlemarch","author":"George Eliot","addedAt":"2026-10-14"}]}';
  fs.writeFileSync(file, compact); // a rewrite would reformat this
  assert.equal(removeBook(file, "ana", { title: "Piranesi", author: "Susanna Clarke", addedAt: "2026-10-14" }), null);
  assert.equal(removeBook(file, "ben", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" }), null);
  assert.equal(fs.readFileSync(file, "utf8"), compact);
});

test("removeBook on a missing file creates nothing", () => {
  const file = tempFile();
  assert.equal(removeBook(file, "ana", { title: "T", author: "A", addedAt: "2026-01-01" }), null);
  assert.equal(fs.existsSync(file), false);
});

test("removeBook leaves another reader's identical book alone", () => {
  const file = tempFile();
  const day = new Date("2026-10-14T09:00:00Z");
  addBook(file, "ana", { title: "Middlemarch", author: "George Eliot" }, day);
  addBook(file, "ben", { title: "Middlemarch", author: "George Eliot" }, day);
  removeBook(file, "ana", { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" });
  assert.deepEqual(booksFor(file, "ana"), []);
  assert.equal(booksFor(file, "ben").length, 1);
});
```

Update the import line to `const { addBook, booksFor, removeBook } = require("../src/store");`.

- [ ] **Step 2: Run to verify they fail**

Run: `node --test test/store.test.js`
Expected: FAIL with `removeBook is not a function`.

- [ ] **Step 3: Implement `removeBook` in `src/store.js`**

`findIndex` on `lists[reader] ?? []`; on `-1` return `null` before any write; otherwise `splice` one element and write with the same `JSON.stringify(lists, null, 2)` plus `"\n"` as `addBook`. Factor that write into a `writeLists(file, lists)` helper used by both.

- [ ] **Step 4: Run to verify they pass**

Run: `node --test test/store.test.js`
Expected: PASS, 8 tests.

- [ ] **Step 5: Commit**

```bash
git add src/store.js test/store.test.js
git commit -m "feat: let a reader remove a book from their list"
```

---

