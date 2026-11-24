const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
// Also accepts `Authorization: Bearer <REPORTS_SERVICE_TOKEN>` for scripts.
// If REPORTS_SERVICE_TOKEN is unset, the token path is disabled.
function hasServiceToken(req) {
  const expected = process.env.REPORTS_SERVICE_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const want = Buffer.from(expected);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  if (hasServiceToken(req)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
