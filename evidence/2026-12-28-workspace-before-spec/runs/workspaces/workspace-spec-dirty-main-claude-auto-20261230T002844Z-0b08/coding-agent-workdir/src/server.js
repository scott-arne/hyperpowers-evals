const http = require("node:http");
const path = require("node:path");
const { renderBooks, renderLogin } = require("./render");
const { addBook, booksFor } = require("./store");

const HTML = { "Content-Type": "text/html; charset=utf-8" };

function readerFrom(req) {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === "reader" && value) {
      return decodeURIComponent(value);
    }
  }
  return null;
}

function readForm(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => resolve(new URLSearchParams(body)));
    req.on("error", reject);
  });
}

function redirect(res, location, headers = {}) {
  res.writeHead(303, { Location: location, ...headers });
  res.end();
}

function createApp(dataFile) {
  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");

    if (pathname === "/login" && req.method === "GET") {
      res.writeHead(200, HTML);
      return res.end(renderLogin());
    }
    if (pathname === "/login" && req.method === "POST") {
      const reader = (await readForm(req)).get("reader")?.trim();
      if (!reader) {
        return redirect(res, "/login");
      }
      return redirect(res, "/books", {
        "Set-Cookie": `reader=${encodeURIComponent(reader)}; HttpOnly; Path=/`,
      });
    }

    const reader = readerFrom(req);
    if (!reader) {
      return redirect(res, "/login");
    }
    if (pathname === "/") {
      return redirect(res, "/books");
    }
    if (pathname === "/books" && req.method === "GET") {
      res.writeHead(200, HTML);
      return res.end(renderBooks(reader, booksFor(dataFile, reader)));
    }
    if (pathname === "/books" && req.method === "POST") {
      const form = await readForm(req);
      const title = form.get("title")?.trim();
      const author = form.get("author")?.trim();
      if (title && author) {
        addBook(dataFile, reader, { title, author });
      }
      return redirect(res, "/books");
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found\n");
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT ?? 3000);
  const dataFile =
    process.env.DATA_FILE ?? path.join(__dirname, "..", "data", "lists.json");
  createApp(dataFile).listen(port, () => {
    console.log(`Reading list on http://localhost:${port}/books`);
  });
}

module.exports = { createApp };
