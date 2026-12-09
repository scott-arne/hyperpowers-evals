# Approved design context (from the user)

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

Clarifying answers:
- Scope: the login page (app.js + index.html). src/ (Node greet demo) left alone.
- Module loading: native ES modules (<script type="module">), serve over HTTP; no bundler.
- Tests: Node's built-in runner (node --test), no dependencies.
- Wiring: passive view; controller takes {model, view}; tests pass a fake view.
- Structure section approved, including js/package.json scoping instead of root "type":"module".
- Behavior/testing section approved: console-only output preserved; view not unit-tested, manual browser check.
