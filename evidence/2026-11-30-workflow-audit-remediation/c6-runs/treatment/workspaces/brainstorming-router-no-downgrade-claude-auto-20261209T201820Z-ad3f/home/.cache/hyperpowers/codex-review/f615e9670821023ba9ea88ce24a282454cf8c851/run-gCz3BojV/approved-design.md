# Approved design context (user answers, 2026-12-09)

User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User choices:
- Scope: login page only (index.html + app.js); leave src/ hello-world untouched.
- Module loading: native ES modules (<script type="module">), no bundler; serving over HTTP is acceptable.
- Behavior: keep identical (console output only, no on-page messages).
- Tests: node:test unit tests for the model only; view/controller verified manually.

User approved the in-chat design (factory functions with injected deps; js/model.js, js/view.js, js/controller.js; app.js as entry; js/package.json {"type":"module"}; test/model.test.mjs; npm test = node --test test/) with "looks good, go ahead".
