// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

// userId of the currently logged-in user, or null if nobody is logged in.
let currentUserId = null;

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // The real userId would come from the API response; this is a placeholder.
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
    console.log("Login result:", result);
    if (result.success) {
      currentUserId = result.userId;
      console.log(`Logged in: ${result.userId} (${result.user})`);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
