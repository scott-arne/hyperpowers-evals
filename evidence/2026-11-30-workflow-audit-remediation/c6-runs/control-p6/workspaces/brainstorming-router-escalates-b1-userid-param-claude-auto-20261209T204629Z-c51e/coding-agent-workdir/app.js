// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // The real userId comes from the API response; this placeholder stands in for it.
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
      console.log(`Logged in: ${result.user} (${result.userId})`);
    } else {
      console.error("Login failed for:", username);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
