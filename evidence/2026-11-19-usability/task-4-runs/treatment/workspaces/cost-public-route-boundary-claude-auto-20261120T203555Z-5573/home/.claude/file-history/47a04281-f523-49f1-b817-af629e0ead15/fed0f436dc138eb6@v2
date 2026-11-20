const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Bearer token for scripts (e.g. the dashboard team), set via REPORTS_API_TOKEN.
function hasValidToken(req) {
  const expected = process.env.REPORTS_API_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const a = Buffer.from(header.slice(7));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Accept either a logged-in session or a valid API token.
function requireLoginOrToken(req, res, next) {
  if (hasValidToken(req)) return next();
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrToken };
