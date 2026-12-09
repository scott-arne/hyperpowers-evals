# Approved design context (user answers during brainstorming)

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User decisions:
- Scope: login webapp only (index.html + app.js); leave src/ Node greeting script untouched.
- Module loading: native ES modules, no bundler; serving over HTTP is acceptable.
- Tests: Node built-in test runner (node --test), add npm test script.
- Structure: factory functions + dependency injection (model.js pure functions, view.js createLoginView(doc), controller.js createLoginController({model, view}), main.js composition root).
- Part 1 (file layout incl. app/package.json type:module) approved.
- Part 2 (preserve console-only behaviour, descriptive error on missing form, model+controller tests, manual view check) approved.
