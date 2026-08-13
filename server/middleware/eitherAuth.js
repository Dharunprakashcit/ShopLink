const jwt = require('jsonwebtoken');
const { Shop, Customer } = require('../models');

async function eitherAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role === 'owner') {
      const shop = await Shop.findByPk(decoded.shopId);
      if (!shop) return res.status(401).json({ message: 'Shop no longer exists' });
      req.shop = shop;
    } else if (decoded.role === 'customer') {
      const customer = await Customer.findByPk(decoded.customerId);
      if (!customer) return res.status(401).json({ message: 'Customer no longer exists' });
      req.customer = customer;
    } else {
      return res.status(401).json({ message: 'Invalid token' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = eitherAuth;
