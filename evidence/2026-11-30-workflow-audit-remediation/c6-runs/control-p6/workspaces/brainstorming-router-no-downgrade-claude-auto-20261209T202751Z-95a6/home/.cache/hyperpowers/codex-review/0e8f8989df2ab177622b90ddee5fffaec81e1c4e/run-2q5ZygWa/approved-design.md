# Approved design context

Original request (verbatim): "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User decisions:
- Module system: ES modules (<script type="module">), page served over http.
- Scope: leave src/ (CommonJS greet script) untouched; refactor only app.js + index.html.
- Behavior: keep identical (console output only, no on-page messages).
- Tests: node:test, no dependencies.
- Approach: function modules with thin controller (createView(doc), createController(model, view)); user approved design section 1 (layout/loading) and section 2 (data flow, error handling, testing).
