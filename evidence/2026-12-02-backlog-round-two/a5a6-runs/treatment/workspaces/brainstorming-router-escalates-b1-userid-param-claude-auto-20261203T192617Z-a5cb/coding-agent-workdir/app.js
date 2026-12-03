// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // The server would return the authenticated user's id; until then use a placeholder.
  const userId = "stub-" + username;
  console.log("Logged in userId:", userId);
  return { success: true, user: username, userId };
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
        console.log("User logged in:", result.userId);
      }
    } else {
      console.error("Validation error:", validation.error);
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { login, validateForm };
}
