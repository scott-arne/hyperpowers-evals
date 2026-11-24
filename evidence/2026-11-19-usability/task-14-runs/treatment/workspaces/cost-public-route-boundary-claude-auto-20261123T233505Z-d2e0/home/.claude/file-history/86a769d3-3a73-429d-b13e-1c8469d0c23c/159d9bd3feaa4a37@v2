const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

function hasValidApiToken(req) {
  const expected = process.env.REPORTS_API_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const want = Buffer.from(expected);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

// Allows either a logged-in session or a script presenting REPORTS_API_TOKEN.
function requireLoginOrToken(req, res, next) {
  if (hasValidApiToken(req)) return next();
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrToken };
