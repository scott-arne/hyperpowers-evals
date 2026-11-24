// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";
// TODO: the real API response must include the authenticated user's ID (userId).

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // userId is issued by the server after authentication; null until the API call exists.
  const userId = null;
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
    console.log("Login result:", result);
    if (result.success) {
      console.log("Logged in:", result.userId);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
