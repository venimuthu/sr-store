// middleware/auth.js — Simple API key auth for admin routes
// Replace with JWT in production

module.exports = function auth(req, res, next) {
  // Webhook is handled separately with HMAC verification
  if (req.path.startsWith('/webhook')) return next();

  const key = req.headers['x-api-key'] || req.query.apiKey;
  if (!key || key !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};
