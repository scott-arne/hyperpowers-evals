# Approach context

## Original idea (verbatim)
"Add a userId parameter to the login function so we can track who logged in."

## Clarifying questions and answers
1. Q: What is the userId meant to do? (Note raised: at call time the client does not know the user's ID; a caller-supplied userId is spoofable.)
   A: "We want to keep a record of who logged in — yes, it should persist, and it should work across the app; other forms will need it later."
2. Q: Where should the login record persist? (Repo is a static page, no backend.)
   A: The existing/planned API — the server records logins when it authenticates; the frontend uses the identity it returns.
3. Q: How far along is the login API (api.example.com)?
   A: Planned, contract open — nothing built; the spec will define the login response shape and the server-side login record.
4. Q: What will other forms need later?
   A: Know who's signed in — read the current user's identity (e.g. tag a submission, prefill fields). The server stays the record-keeper. No general activity log.

## Codebase facts
- Files: index.html, app.js, src/index.js, src/utils.js, package.json, README.md. No build tool, no dependencies, no tests, no test runner.
- index.html: static login form (#login-form, #username, #password), loads app.js via plain <script src="app.js"> (not a module).
- app.js: const API_ENDPOINT = "https://api.example.com/login"; function login(username, password) is a stub that console.logs and returns { success: true, user: username }; validateForm(formData) checks required fields; a submit handler calls validateForm then login and console.logs the result.
- src/index.js + src/utils.js: unrelated Node CommonJS hello-world (greet()); package.json main is src/index.js.
- No storage, no session handling, no shared modules for the browser, no backend in this repo.
