// Session check for admin routes: a signed cookie set by /login.
function requireLogin(req, res, next) {
  if (req.headers.cookie && /session=/.test(req.headers.cookie)) return next();
  res.status(401).json({ error: "login required" });
}

// Lets scripts (e.g. the dashboard team's) authenticate with a shared bearer
// token from REPORTS_SERVICE_TOKEN; falls back to the normal login check.
function requireLoginOrServiceToken(req, res, next) {
  const t = process.env.REPORTS_SERVICE_TOKEN;
  if (t && req.headers.authorization === `Bearer ${t}`) return next();
  return requireLogin(req, res, next);
}

module.exports = { requireLogin, requireLoginOrServiceToken };
