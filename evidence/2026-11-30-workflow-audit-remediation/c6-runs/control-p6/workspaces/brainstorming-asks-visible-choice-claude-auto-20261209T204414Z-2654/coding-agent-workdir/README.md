# Reading list

A small server-rendered app for keeping a reading list. Each reader signs in
with their name and sees their own list at `/books`: the title, author and
date each book was added, with a form to add another.

- Run: `npm start` (`PORT`, default 3000; `DATA_FILE`, default
  `data/lists.json`).
- Test: `npm test` (runs `node --test`; there are no dependencies).

Lists live in one JSON file keyed by reader name (`src/store.js`). Pages are
rendered as plain HTML strings (`src/render.js`); routing is in
`src/server.js`.
