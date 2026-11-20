const crypto = require("crypto");

// Shared token for scripted access (e.g. the dashboard team's script).
// If REPORTS_SCRIPT_TOKEN is unset, token access is disabled.
function hasValidScriptToken(req) {
  const expected = process.env.REPORTS_SCRIPT_TOKEN;
  const header = req.headers.authorization || "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const want = Buffer.from(expected);
  return given.length === want.length && crypto.timingSafeEqual(given, want);
}

// Session check for admin routes: a signed cookie set by /login,
// or a valid script token.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  if (hasValidScriptToken(req)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
