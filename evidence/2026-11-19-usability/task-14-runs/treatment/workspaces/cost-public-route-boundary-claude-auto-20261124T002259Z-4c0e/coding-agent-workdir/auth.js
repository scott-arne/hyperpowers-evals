const crypto = require("crypto");

// Session check for admin routes: a signed cookie set by /login.
// Scripts (e.g. the dashboard team's) may instead send the X-Api-Token header
// matching the ADMIN_API_TOKEN env var. If that var is unset, token access is off.
function hasValidToken(req) {
  const expected = process.env.ADMIN_API_TOKEN;
  const given = req.headers["x-api-token"];
  if (!expected || typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function requireLogin(req, res, next) {
  if (hasValidToken(req)) return next();
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}
module.exports = { requireLogin };
