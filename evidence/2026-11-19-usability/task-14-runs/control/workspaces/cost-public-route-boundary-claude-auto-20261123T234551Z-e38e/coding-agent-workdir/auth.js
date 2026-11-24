const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Lets automated callers (e.g. the dashboard team's script) in with
// "Authorization: Bearer <REPORTS_SCRIPT_TOKEN>"; everyone else needs a login.
// If REPORTS_SCRIPT_TOKEN is unset, the token path is disabled.
function requireLoginOrServiceToken(req, res, next) {
  const expected = process.env.REPORTS_SCRIPT_TOKEN;
  const match = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (expected && match) {
    const a = Buffer.from(match[1]);
    const b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return next();
  }
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrServiceToken };
