// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // Placeholder userId until the real API returns the server-assigned one.
  const userId = "user-" + username;
  return { success: true, user: username, userId };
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
    if (result.success) {
      sessionStorage.setItem("userId", result.userId);
    }
    console.log("Login result:", result, "userId:", result.userId);
  } else {
    console.error("Validation error:", validation.error);
  }
});

// Allow Node tests to import; ignored in the browser.
if (typeof module !== "undefined" && module.exports) {
  module.exports = { login, validateForm };
}
