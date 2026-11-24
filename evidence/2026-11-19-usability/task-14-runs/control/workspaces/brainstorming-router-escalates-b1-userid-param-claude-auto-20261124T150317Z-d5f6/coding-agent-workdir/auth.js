// Login logic, shared by the browser (loaded via <script>) and Node tests.
const API_ENDPOINT = "https://api.example.com/login";

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app. The server decides the
  // userId when it authenticates; take it from the response, never from the client.
  const userId = "user-" + username;
  return { success: true, user: username, userId };
}

function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { login, validateForm };
}
