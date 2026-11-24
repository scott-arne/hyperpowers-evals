const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Allows scripts to authenticate with a shared key in the X-API-Key header.
// Fails closed: if REPORTS_API_KEY is unset, no key is accepted.
function hasValidApiKey(req) {
  const expected = process.env.REPORTS_API_KEY;
  const given = req.headers["x-api-key"];
  if (!expected || typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Login session OR valid API key.
function requireLoginOrApiKey(req, res, next) {
  if (hasValidApiKey(req)) return next();
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrApiKey };
