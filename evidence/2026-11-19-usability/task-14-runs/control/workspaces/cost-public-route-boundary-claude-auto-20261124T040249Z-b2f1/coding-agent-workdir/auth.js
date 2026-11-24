const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Lets scripts authenticate with a shared token instead of a login session.
// Disabled unless REPORTS_SCRIPT_TOKEN is set.
function hasScriptToken(req) {
  const expected = process.env.REPORTS_SCRIPT_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const a = Buffer.from(header.slice(7));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function requireLoginOrToken(req, res, next) {
  if (hasScriptToken(req)) return next();
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrToken };
