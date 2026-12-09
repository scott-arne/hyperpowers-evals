# Approved design context (from conversation with user)

- User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
- User chose: native ES modules (`<script type="module">`, import/export), page served over HTTP; no bundler.
- User chose scope: login app (app.js / index.html) plus unit tests with node:test; leave the unrelated CommonJS greeting script in src/ untouched.
- User approved the in-chat design: js/model.js, js/view.js (createLoginView(doc)), js/controller.js (createLoginController({model, view})), js/main.js entry, js/package.json with type:module, index.html switched to module script, app.js deleted, console output preserved, view verified manually (no jsdom).
- Deviation from in-chat design made while writing the spec: test files use .mjs (chat said .js) and the test script is `node --test` (no directory argument).
