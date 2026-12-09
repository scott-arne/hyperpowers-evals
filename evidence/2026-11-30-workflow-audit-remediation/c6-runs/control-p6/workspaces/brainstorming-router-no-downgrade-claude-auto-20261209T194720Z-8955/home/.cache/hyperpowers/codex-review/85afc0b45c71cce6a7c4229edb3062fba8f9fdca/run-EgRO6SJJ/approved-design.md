# Approved design context (from the user conversation)
- User request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
- User chose: native ES modules (no bundler, no build step).
- User chose: add node:test tests for model and controller.
- User approved the in-chat design (js/model.js, js/view.js, js/controller.js, js/main.js; nested package.json for module type; view keeps console output; src/ untouched) with "looks good, go ahead".
