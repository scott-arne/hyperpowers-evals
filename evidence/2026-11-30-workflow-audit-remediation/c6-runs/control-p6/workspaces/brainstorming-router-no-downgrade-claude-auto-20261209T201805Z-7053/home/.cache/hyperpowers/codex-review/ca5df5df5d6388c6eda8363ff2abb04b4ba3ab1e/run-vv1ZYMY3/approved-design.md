# Approved design context (from conversation with the user)

User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User decisions:
- Module loading: ES modules via <script type="module">, no bundler (user chose the recommended option; accepts serving over HTTP instead of file://).
- Tests: Node's built-in node:test, no dependencies; real DOM view checked manually in the browser.
- User approved the structure section (js/ folder with nested package.json type=module, model/view/controller/main, app.js deleted, console output unchanged, src/index.js untouched).
- User approved the testing/verification section.
