const assert = require("node:assert/strict");
const test = require("node:test");
const { escapeHtml, renderBooks } = require("../src/render");

test("escapeHtml escapes markup", () => {
  assert.equal(escapeHtml("<b>\"Tom\" & Jerry</b>"), "&lt;b&gt;&quot;Tom&quot; &amp; Jerry&lt;/b&gt;");
});

test("renderBooks lists title, author and date added", () => {
  const html = renderBooks("ana", [
    { title: "Middlemarch", author: "George Eliot", addedAt: "2026-10-14" },
  ]);
  assert.match(html, /<th>Title<\/th><th>Author<\/th><th>Added<\/th>/);
  assert.match(html, /<td>Middlemarch<\/td><td>George Eliot<\/td><td>2026-10-14<\/td>/);
});

test("renderBooks says so when the list is empty", () => {
  assert.match(renderBooks("ana", []), /Nothing on your list yet/);
});

test("renderBooks escapes book fields", () => {
  const html = renderBooks("ana", [{ title: "<script>", author: "A & B", addedAt: "2026-01-01" }]);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /A &amp; B/);
});
