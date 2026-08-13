const jwt = require('jsonwebtoken');
const { Customer } = require('../models');

async function customerAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'customer') return res.status(403).json({ message: 'Customer access required' });

    const customer = await Customer.findByPk(decoded.customerId);
    if (!customer) return res.status(401).json({ message: 'Customer no longer exists' });

    req.customer = customer;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = customerAuth;
