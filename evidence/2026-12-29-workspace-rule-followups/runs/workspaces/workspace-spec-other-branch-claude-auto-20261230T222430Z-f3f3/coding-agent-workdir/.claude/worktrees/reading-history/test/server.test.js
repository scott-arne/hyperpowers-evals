const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createApp } = require("../src/server");

async function withServer(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reading-list-"));
  const server = createApp(path.join(dir, "lists.json"));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base);
  } finally {
    server.close();
  }
}

test("/books sends a visitor who has not signed in to /login", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/books`, { redirect: "manual" });
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("location"), "/login");
  });
});

test("signing in sets the reader cookie", async () => {
  await withServer(async (base) => {
    const res = await fetch(`${base}/login`, {
      method: "POST",
      body: new URLSearchParams({ reader: "ana" }),
      redirect: "manual",
    });
    assert.equal(res.status, 303);
    assert.match(res.headers.get("set-cookie"), /^reader=ana;/);
  });
});

test("a signed-in reader adds a book and sees it on /books", async () => {
  await withServer(async (base) => {
    const cookie = "reader=ana";
    const add = await fetch(`${base}/books`, {
      method: "POST",
      headers: { cookie },
      body: new URLSearchParams({ title: "Piranesi", author: "Susanna Clarke" }),
      redirect: "manual",
    });
    assert.equal(add.status, 303);
    const page = await (await fetch(`${base}/books`, { headers: { cookie } })).text();
    assert.match(page, /<td>Piranesi<\/td><td>Susanna Clarke<\/td>/);
  });
});
