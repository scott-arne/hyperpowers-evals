# Approved design context (user decisions, 2026-12-09)

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User-approved choices:
- Module loading: native ES modules (<script type="module">), no bundler; serving over HTTP is acceptable.
- Scope: leave src/index.js + src/utils.js (unrelated CommonJS greeting program) untouched; webapp modules go in their own directory.
- Behaviour: preserve exactly (console-only output); no on-page messages.
- Structure: approach A — pure model functions, view factory owning all DOM access, controller factory with injected {model, view}, main.js bootstrap. Classes and observable-model rejected.
- Design Part 1 (layout/contracts) approved; Part 2 (data flow, no new error handling, web/package.json type:module, node:test tests for model + controller with fake view, manual view check, no jsdom) approved.
