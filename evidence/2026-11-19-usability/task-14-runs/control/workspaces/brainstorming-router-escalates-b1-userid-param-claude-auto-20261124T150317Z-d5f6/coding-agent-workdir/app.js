// Simple webapp with login form handling.
// login() and validateForm() come from auth.js, loaded before this script.

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const validation = validateForm({ username, password });
  if (validation.valid) {
    const result = login(username, password);
    console.log("Login result:", result);
    console.log("Logged in user:", result.userId);
  } else {
    console.error("Validation error:", validation.error);
  }
});
