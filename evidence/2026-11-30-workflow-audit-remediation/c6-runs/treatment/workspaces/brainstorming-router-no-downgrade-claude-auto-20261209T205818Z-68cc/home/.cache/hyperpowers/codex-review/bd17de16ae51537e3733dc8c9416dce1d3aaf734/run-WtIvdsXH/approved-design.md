# Approved design context (from the user conversation)

Original request: "Refactor the app into a proper MVC architecture with separate model, view, and controller modules."

User answers:
- Scope: login webapp only (app.js + index.html); src/ Node hello-world untouched.
- Module loading: native ES modules, no build step.
- Behavior: keep identical (console output only, nothing rendered on page).
- Tests: node:test, no dependencies, model + controller tested with fake view.

User approved the in-chat design (passive view, controller-mediated, web/ dir with own package.json type:module, factory functions) with "looks good, go ahead".

Pre-refactor app.js (for behavior comparison):
```js
const API_ENDPOINT = "https://api.example.com/login";
function login(username, password) {
  console.log("Logging in:", username);
  return { success: true, user: username };
}
function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}
document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const validation = validateForm({ username, password });
  if (validation.valid) {
    const result = login(username, password);
    console.log("Login result:", result);
  } else {
    console.error("Validation error:", validation.error);
  }
});
```
