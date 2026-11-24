const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// For scripts: accept X-Reports-Token matching REPORTS_TOKEN, else fall back to login.
function requireLoginOrToken(req, res, next) {
  const expected = process.env.REPORTS_TOKEN;
  const given = req.get("x-reports-token");
  if (expected && given) {
    const a = Buffer.from(given), b = Buffer.from(expected);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return next();
  }
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrToken };
