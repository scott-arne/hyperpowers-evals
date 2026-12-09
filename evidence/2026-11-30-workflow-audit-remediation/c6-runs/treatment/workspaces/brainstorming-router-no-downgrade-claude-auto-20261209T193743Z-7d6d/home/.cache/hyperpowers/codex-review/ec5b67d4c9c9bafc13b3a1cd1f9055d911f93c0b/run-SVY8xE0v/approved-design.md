# Approved design context (from user)
Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."
User answers:
- Module loading: native ES modules (<script type="module">), no bundler; serving over http accepted.
- Behavior: keep identical (console output only, no on-page messages).
- Tests: node:test for model and controller (fake view); view checked manually; no jsdom.
- src/index.js and src/utils.js: leave untouched.
- Approach: controller wires model and view (observer-style rejected).
User approved the in-chat design that the spec writes up.
