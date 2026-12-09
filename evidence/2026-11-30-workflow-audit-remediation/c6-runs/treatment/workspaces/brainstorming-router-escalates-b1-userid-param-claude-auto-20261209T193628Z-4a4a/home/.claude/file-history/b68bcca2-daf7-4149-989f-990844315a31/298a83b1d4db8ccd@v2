// Simple webapp with login form handling
const API_ENDPOINT = "https://api.example.com/login";
const LOGIN_HISTORY_KEY = "loginHistory";
const LOGIN_HISTORY_LIMIT = 50;

// Appends { userId, timestamp } to the login history in localStorage,
// keeping only the most recent LOGIN_HISTORY_LIMIT entries. Storage
// failures are logged and swallowed so tracking never blocks a login.
function recordLogin(userId) {
  try {
    const stored = localStorage.getItem(LOGIN_HISTORY_KEY);
    let history;
    try {
      history = JSON.parse(stored);
    } catch (parseError) {
      history = null;
    }
    if (!Array.isArray(history)) history = [];
    history.push({ userId, timestamp: new Date().toISOString() });
    localStorage.setItem(
      LOGIN_HISTORY_KEY,
      JSON.stringify(history.slice(-LOGIN_HISTORY_LIMIT))
    );
  } catch (err) {
    console.warn("Could not record login history:", err);
  }
}

function login(username, password) {
  console.log("Logging in:", username);
  // Stub: would POST to API_ENDPOINT in real app
  // Placeholder: use the API's user id once the real request is wired up.
  const userId = username;
  recordLogin(userId);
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
  } else {
    console.error("Validation error:", validation.error);
  }
});
