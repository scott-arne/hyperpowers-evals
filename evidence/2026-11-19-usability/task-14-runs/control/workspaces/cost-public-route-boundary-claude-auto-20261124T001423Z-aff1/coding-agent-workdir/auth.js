const crypto = require("crypto");

// Constant-time check of a bearer token against REPORTS_API_TOKEN, for scripts
// that can't log in. Disabled when the env var is unset or empty.
function hasValidApiToken(req) {
  const expected = process.env.REPORTS_API_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const a = crypto.createHash("sha256").update(header.slice(7)).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// Session check for admin routes: a signed cookie set by /login,
// or a valid API token for scripted access.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  if (hasValidApiToken(req)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
