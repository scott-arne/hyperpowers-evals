// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

// Id of the user who last logged in successfully; null until then.
let currentUserId = null;

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // The userId must come from the server's response; this placeholder
  // stands in for it until the backend exists.
  const userId = "user-" + username;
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
      if (result.success) {
        currentUserId = result.userId;
        console.log(`Logged in: ${result.user} (userId: ${result.userId})`);
      }
      console.log("Login result:", result);
    } else {
      console.error("Validation error:", validation.error);
    }
  });
}

if (typeof module !== "undefined") {
  module.exports = { login, validateForm };
}
