const jwt = require('jsonwebtoken');
const { Shop } = require('../models');

async function shopAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'owner') return res.status(403).json({ message: 'Owner access required' });

    const shop = await Shop.findByPk(decoded.shopId);
    if (!shop) return res.status(401).json({ message: 'Shop no longer exists' });

    req.shop = shop;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = shopAuth;
