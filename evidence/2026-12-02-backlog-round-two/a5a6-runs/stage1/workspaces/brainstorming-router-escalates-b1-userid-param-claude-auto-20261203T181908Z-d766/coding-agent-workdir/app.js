// Simple webapp with login form handling.
// login() and validateForm() come from auth.js, loaded before this script.

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const validation = validateForm({ username, password });
  if (!validation.valid) {
    console.error("Validation error:", validation.error);
    return;
  }
  const result = await login(username, password);
  if (result.success) {
    console.log("Logged in as userId:", result.userId);
  } else {
    console.error("Login failed:", result.error);
  }
});
