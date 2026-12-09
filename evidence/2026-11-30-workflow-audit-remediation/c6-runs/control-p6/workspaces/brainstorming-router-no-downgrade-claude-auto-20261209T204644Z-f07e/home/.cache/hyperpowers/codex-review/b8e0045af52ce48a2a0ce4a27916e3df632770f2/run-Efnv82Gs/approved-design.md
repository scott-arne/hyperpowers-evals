# Approved design context (from the brainstorming session)

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User decisions (each chosen explicitly):
1. Module loading: native ES modules (<script type="module">), no bundler; page served over http.
2. src/index.js and src/utils.js (unrelated Node CommonJS script): leave untouched; MVC code in its own folder.
3. Behavior: pure refactor; console output unchanged; no on-page messages.
4. Tests: Node built-in runner (node --test) for model and controller; view verified manually.
5. Wiring: controller receives a passive view and a pure model by injection (rejected: observable model; DOM-touching controller).
6. Design sections approved: layout (app/ with app/package.json type=module, npm test = node --test app/test/), interfaces (as in spec), testing (as in spec).
Environment: Node v26.14.0.
