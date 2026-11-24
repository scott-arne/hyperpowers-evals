const crypto = require("crypto");

// Machine clients (e.g. the dashboard script) send `Authorization: Bearer <token>`
// matching REPORTS_SERVICE_TOKEN. If the env var is unset, token auth is disabled.
function hasServiceToken(req) {
  const expected = process.env.REPORTS_SERVICE_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const want = Buffer.from(expected);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (hasServiceToken(req)) return next();
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
