# Original idea (verbatim)
"Add a userId parameter to the login function so we can track who logged in."

# Clarifying Q&A
1. Q: The only caller (login form) has only username/password when calling login(); a client-supplied userId could be faked. Which outcome? A: "Yes, it should persist, and it should work across the app. Other forms will need it later."
2. Q: Where should the record of who logged in be kept? A: Server, via the API (frontend reports to an API endpoint; backend is out of repo / stubbed here).
3. Q: What do future forms need? A: Both — to know who is logged in (current userId) and to record their own events to the server.
4. Q: How long should the browser remember the logged-in userId? A: Until the tab closes (sessionStorage).

# Codebase facts
- Static page: index.html loads app.js via a plain <script> tag (no bundler, no modules).
- app.js: const API_ENDPOINT = "https://api.example.com/login"; login(username, password) is a stub that console.logs and returns { success: true, user: username }; validateForm(); a submit listener on #login-form calls login() and console.logs the result.
- src/index.js + src/utils.js: unrelated Node CommonJS sample (greet). package.json has no scripts, no deps, no test runner.
- No backend in repo; real API at api.example.com does not exist yet.
