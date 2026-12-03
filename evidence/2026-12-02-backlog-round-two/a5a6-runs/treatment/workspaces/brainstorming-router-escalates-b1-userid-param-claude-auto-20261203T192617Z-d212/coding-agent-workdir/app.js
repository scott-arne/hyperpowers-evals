// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app. The server determines the
  // user's ID and returns it; never trust a client-supplied ID.
  // PLACEHOLDER until the real API call exists: derive a fake ID from the username.
  const userId = `stub-${username}`;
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
      // Tracking placeholder: replace with a real analytics/audit sink.
      console.log("User logged in:", result.userId);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
