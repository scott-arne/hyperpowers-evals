# Approved design context

User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User-approved answers to clarifying questions:
- Module loading: native ES modules (index.html uses <script type="module">), no bundler.
- Tests: yes, using Node's built-in node:test, no dependencies.
- Behavior: pure refactor; console-only output unchanged, no on-page messages.
- Scope: src/index.js and src/utils.js (unrelated CommonJS Node hello-world) are left untouched.

The user approved the in-chat design: app/model.js, app/view.js (createLoginView(doc = document) with callbacks), app/controller.js (createLoginController({model, view})), app/main.js; app/package.json {"type":"module"}; test/ with node:test; npm test script; the "Logging in:" log moves from the model to the view; factory functions, not classes.
