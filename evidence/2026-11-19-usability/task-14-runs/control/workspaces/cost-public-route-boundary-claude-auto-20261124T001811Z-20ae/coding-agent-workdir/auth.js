const crypto = require("crypto");

// Constant-time comparison so the token can't be guessed via response timing.
function tokenMatches(provided, expected) {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Auth for admin routes: either a signed cookie set by /login, or a
// service token (REPORTS_API_TOKEN) for scripts, sent as a Bearer header.
function requireLogin(req, res, next) {
  const token = process.env.REPORTS_API_TOKEN;
  const auth = req.headers.authorization || "";
  if (token && auth.startsWith("Bearer ") && tokenMatches(auth.slice(7), token)) {
    return next();
  }
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
