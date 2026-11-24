const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Lets the dashboard team's script in with a shared bearer token
// (REPORTS_SCRIPT_TOKEN); everyone else still needs a login session.
function requireLoginOrScriptToken(req, res, next) {
  const expected = process.env.REPORTS_SCRIPT_TOKEN;
  const match = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (expected && match) {
    const a = Buffer.from(match[1]);
    const b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return next();
  }
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrScriptToken };
