const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');

const client = jwksClient({
  jwksUri: `https://${process.env.AZURE_TENANT_ID}.b2clogin.com/${process.env.AZURE_TENANT_ID}.onmicrosoft.com/discovery/v2.0/keys`
});

function getKey(header, callback) {
  client.getSigningKey(header.kid, (err, key) => {
    callback(err, key?.getPublicKey());
  });
}

function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  jwt.verify(token, getKey, {}, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.user = decoded;
    next();
  });
}

function requireAdmin(req, res, next) {
  const roles = req.user?.roles || [];
  if (!roles.includes('Admin')) return res.status(403).json({ error: 'Admins only' });
  next();
}

module.exports = { requireAuth, requireAdmin };