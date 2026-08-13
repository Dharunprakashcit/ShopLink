const jwt = require('jsonwebtoken');
const { Customer, Shop } = require('../models');
const { generateOtp, hashOtp, verifyOtpHash, otpExpiry, isExpired } = require('../utils/otp');
const { normalizePhone, isValidPhone } = require('../utils/phone');

function signToken(customer) {
  return jwt.sign({ customerId: customer.id, role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function sanitize(customer) {
  return {
    id: customer.id,
    shopId: customer.shopId,
    name: customer.name,
    phone: customer.phone,
    type: customer.type,
    creditLimit: customer.creditLimit,
    balance: customer.balance,
    dueDate: customer.dueDate,
  };
}

async function sendOtp(req, res, next) {
  try {
    const { phone } = req.body;
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });
    }
    const mobile = normalizePhone(phone);
    const customer = await Customer.findOne({ where: { phone: mobile } });
    if (!customer) {
      return res.status(404).json({ message: 'No customer account found for this phone number. Ask your shop owner to add you first.' });
    }

    const otp = generateOtp();
    customer.otpCode = await hashOtp(otp);
    customer.otpExpiresAt = otpExpiry();
    await customer.save();

    // Dev-only: no SMS gateway configured, so the OTP is returned directly instead of being sent by SMS.
    res.json({ message: 'OTP generated', devOtp: otp });
  } catch (err) {
    next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const { phone, otp } = req.body;
    if (!isValidPhone(phone) || !otp) {
      return res.status(400).json({ message: 'Phone and OTP are required' });
    }
    const mobile = normalizePhone(phone);
    const customer = await Customer.findOne({ where: { phone: mobile } });
    if (!customer) return res.status(404).json({ message: 'No customer account found for this phone number' });

    if (isExpired(customer.otpExpiresAt)) {
      return res.status(400).json({ message: 'OTP expired, please request a new one' });
    }
    const match = await verifyOtpHash(otp, customer.otpCode);
    if (!match) return res.status(400).json({ message: 'Incorrect OTP' });

    customer.otpCode = null;
    customer.otpExpiresAt = null;
    await customer.save();

    res.json({ token: signToken(customer), customer: sanitize(customer) });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  const shop = await Shop.findByPk(req.customer.shopId);
  res.json({ customer: sanitize(req.customer), shopName: shop?.name || 'Shop' });
}

module.exports = { sendOtp, verifyOtp, me };
