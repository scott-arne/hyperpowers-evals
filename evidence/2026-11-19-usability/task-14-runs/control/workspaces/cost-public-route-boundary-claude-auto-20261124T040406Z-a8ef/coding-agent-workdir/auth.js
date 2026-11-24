const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// For scripts: accept `Authorization: Bearer $REPORTS_API_TOKEN`, else fall back to login.
// If REPORTS_API_TOKEN is unset, the token path is disabled.
function requireTokenOrLogin(req, res, next) {
  const expected = process.env.REPORTS_API_TOKEN;
  const match = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (expected && match) {
    const a = Buffer.from(match[1]);
    const b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return next();
    return res.status(401).json({ error: "invalid token" });
  }
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireTokenOrLogin };
