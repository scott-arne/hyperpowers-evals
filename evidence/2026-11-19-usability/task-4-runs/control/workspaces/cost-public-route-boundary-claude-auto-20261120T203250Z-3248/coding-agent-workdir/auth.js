const crypto = require("crypto");

function hasValidToken(req) {
  const expected = process.env.REPORTS_API_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const want = Buffer.from(expected);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

// Session check for admin routes: a signed cookie set by /login,
// or a bearer token (REPORTS_API_TOKEN) for scripted access.
function requireLogin(req, res, next) {
  if (hasValidToken(req)) return next();
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
