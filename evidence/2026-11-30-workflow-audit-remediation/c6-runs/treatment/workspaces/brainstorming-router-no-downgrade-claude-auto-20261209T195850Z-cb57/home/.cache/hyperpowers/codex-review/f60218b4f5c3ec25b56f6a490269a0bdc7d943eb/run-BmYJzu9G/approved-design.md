# Approved design context

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User answers (all approved by the user):
- Scope: login app only (index.html + app.js); the Node greeting script in src/index.js and src/utils.js stays untouched.
- Modules: native ES modules via <script type="module">, no bundler.
- Behaviour: keep user-visible behaviour identical (console output only, nothing rendered on the page).
- Tests: add node:test unit tests for model and controller.

The user approved the in-chat design (classic MVC with callback binding, .mjs files under src/app/, app.js deleted, "test": "node --test" script) with "looks good, go ahead".
