// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function trackLogin(userId) {
  // Placeholder: swap in a real analytics/logging call here.
  console.log(`[login-tracking] userId=${userId} at=${new Date().toISOString()}`);
}

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app; the real userId
  // comes from the API response.
  const result = { success: true, user: username, userId: "user-" + username };
  if (result.success) {
    trackLogin(result.userId);
  }
  return result;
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
