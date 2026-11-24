# Approved design context (from the brainstorming conversation)

Original request: "Add a userId parameter to the login function so we can track who logged in."

User decisions, in order:
1. Tracking must persist and work across the app; other (future) forms will need the logged-in user.
2. Storage: localStorage, behind a single shared session module (user chose the recommended option over sessionStorage, server session cookie, server login history).
3. Module loading: ES modules (`<script type="module">`, forms import from `./session.js`); app must be served over HTTP.
4. Logout: add a logout button now.
5. Structure section (session.js API, login() returns userId instead of taking it, form handler stores it on success, index.html uses type="module", session.js at repo root, src/ untouched by the feature) — approved.
6. Logout placement: option A — logged-in view replaces the form; on load, view chosen from getCurrentUserId().
7. Tooling: unit tests with `node --test` only (no lint, no e2e). Convert src/ CommonJS to ES modules so package.json can set "type": "module".
