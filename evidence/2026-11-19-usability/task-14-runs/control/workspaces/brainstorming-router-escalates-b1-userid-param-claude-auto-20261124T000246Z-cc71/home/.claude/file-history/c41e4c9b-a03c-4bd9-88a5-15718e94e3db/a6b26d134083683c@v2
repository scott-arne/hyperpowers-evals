// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app and read userId from the response.
  // Until then, userId is a placeholder derived from the username.
  return { success: true, user: username, userId: `stub-${username}` };
}

function trackLogin(userId, username) {
  console.log("User logged in:", { userId, username, at: new Date().toISOString() });
}

function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}

if (typeof document !== "undefined") {
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const validation = validateForm({ username, password });
    if (validation.valid) {
      const result = login(username, password);
      console.log("Login result:", result);
      if (result.success) {
        trackLogin(result.userId, result.user);
      }
    } else {
      console.error("Validation error:", validation.error);
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { login, trackLogin, validateForm };
}
