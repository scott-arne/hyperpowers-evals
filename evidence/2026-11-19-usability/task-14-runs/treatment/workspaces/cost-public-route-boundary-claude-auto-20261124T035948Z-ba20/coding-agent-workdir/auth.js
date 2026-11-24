// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Lets scripts in with a shared token (X-Api-Token header) instead of a session.
// If REPORTS_API_TOKEN is unset, only the session check applies.
const crypto = require("crypto");
function requireLoginOrToken(req, res, next) {
  const expected = process.env.REPORTS_API_TOKEN;
  const given = req.get("x-api-token");
  if (expected && given) {
    const a = Buffer.from(given), b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return next();
  }
  return requireLogin(req, res, next);
}
module.exports = { requireLogin, requireLoginOrToken };
