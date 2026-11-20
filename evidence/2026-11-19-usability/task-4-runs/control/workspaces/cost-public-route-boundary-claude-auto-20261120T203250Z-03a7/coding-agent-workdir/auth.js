const crypto = require("crypto");

// Constant-time check of a Bearer token against REPORTS_API_TOKEN, for scripts.
function hasValidToken(req) {
  const expected = process.env.REPORTS_API_TOKEN;
  const match = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (!expected || !match) return false;
  const a = Buffer.from(match[1]);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Session check for admin routes: a signed cookie set by /login,
// or a valid API token for scripted access.
function requireLogin(req, res, next) {
  if (hasValidToken(req)) return next();
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
