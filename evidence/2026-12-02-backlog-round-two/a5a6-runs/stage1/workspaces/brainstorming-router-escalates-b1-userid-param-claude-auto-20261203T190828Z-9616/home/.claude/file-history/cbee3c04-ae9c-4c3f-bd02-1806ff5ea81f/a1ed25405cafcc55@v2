// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // userId must come from the server's auth response, never from the client:
  // a client-supplied ID is unverified. Placeholder until the API is wired up.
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
      // Tracking point: replace with an analytics/audit call as needed.
      console.log("User logged in:", { userId: result.userId, username: result.user });
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
