// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app.
  // The real userId comes from the server's response; this placeholder
  // stands in until that request exists.
  const userId = "stub-" + username;
  return { success: true, userId, username };
}

// Records a successful login. Single place to hook in analytics or auditing.
function trackLogin(userId) {
  console.log("User logged in:", userId);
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
      trackLogin(result.userId);
    }
  } else {
    console.error("Validation error:", validation.error);
  }
});
