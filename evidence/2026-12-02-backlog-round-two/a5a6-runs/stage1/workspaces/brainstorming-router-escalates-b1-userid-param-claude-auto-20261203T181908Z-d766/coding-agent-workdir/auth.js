// Login and form validation. Loaded by the browser as a plain script
// (defines globals) and by Node tests via require().
const API_ENDPOINT = "https://api.example.com/login";

// Authenticates against the login API. The server decides the userId and
// records the login event; the client only reads userId back.
async function login(username, password) {
  let response;
  try {
    response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch (err) {
    return { success: false, error: err.message };
  }

  let body = {};
  try {
    body = await response.json();
  } catch {
    // Fall through with an empty body; handled below.
  }

  if (!response.ok) {
    return { success: false, error: body.error || `Login failed (${response.status})` };
  }
  if (!body.userId) {
    return { success: false, error: "Login response missing userId" };
  }
  return { success: true, userId: body.userId, username };
}

function validateForm(formData) {
  if (!formData.username || !formData.password) {
    return { valid: false, error: "Missing required fields" };
  }
  return { valid: true };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { API_ENDPOINT, login, validateForm };
}
