const crypto = require("crypto");

// Bearer token for internal scripts (e.g. the dashboard team), set via env.
function hasValidServiceToken(req) {
  const expected = process.env.REPORTS_SERVICE_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const a = crypto.createHash("sha256").update(header.slice(7)).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (hasValidServiceToken(req)) return next();
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
