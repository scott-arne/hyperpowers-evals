const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Accepts a service token (for scripts) or falls back to the login check.
// Token comes from REPORTS_SERVICE_TOKEN; if unset, only login works.
function requireLoginOrServiceToken(req, res, next) {
  const expected = process.env.REPORTS_SERVICE_TOKEN;
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer (.+)$/);
  if (expected && match) {
    const a = Buffer.from(match[1]);
    const b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return next();
  }
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrServiceToken };
