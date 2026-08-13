const jwt = require('jsonwebtoken');
const { Shop } = require('../models');
const { generateOtp, hashOtp, verifyOtpHash, otpExpiry, isExpired } = require('../utils/otp');
const { normalizePhone, isValidPhone } = require('../utils/phone');

function signToken(shop) {
  return jwt.sign({ shopId: shop.id, role: 'owner' }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function sanitize(shop) {
  return { id: shop.id, name: shop.name, ownerName: shop.ownerName, phone: shop.phone, address: shop.address, upiId: shop.upiId };
}

async function register(req, res, next) {
  try {
    const { name, ownerName, phone, address, upiId } = req.body;
    if (!name || !ownerName || !phone) {
      return res.status(400).json({ message: 'Shop name, owner name, and phone are required' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });
    }

    const mobile = normalizePhone(phone);
    const existing = await Shop.findOne({ where: { phone: mobile } });
    if (existing) {
      return res.status(400).json({ message: 'A shop is already registered with this phone number' });
    }

    const shop = await Shop.create({ name, ownerName, phone: mobile, address: address || '', upiId: upiId || '' });
    res.status(201).json({ shop: sanitize(shop) });
  } catch (err) {
    next(err);
  }
}

async function sendOtp(req, res, next) {
  try {
    const { phone } = req.body;
    if (!isValidPhone(phone)) {
      return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });
    }
    const mobile = normalizePhone(phone);
    const shop = await Shop.findOne({ where: { phone: mobile } });
    if (!shop) {
      return res.status(404).json({ message: 'No shop registered with this phone number' });
    }

    const otp = generateOtp();
    shop.otpCode = await hashOtp(otp);
    shop.otpExpiresAt = otpExpiry();
    await shop.save();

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
    const shop = await Shop.findOne({ where: { phone: mobile } });
    if (!shop) return res.status(404).json({ message: 'No shop registered with this phone number' });

    if (isExpired(shop.otpExpiresAt)) {
      return res.status(400).json({ message: 'OTP expired, please request a new one' });
    }
    const match = await verifyOtpHash(otp, shop.otpCode);
    if (!match) return res.status(400).json({ message: 'Incorrect OTP' });

    shop.otpCode = null;
    shop.otpExpiresAt = null;
    await shop.save();

    res.json({ token: signToken(shop), shop: sanitize(shop) });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  res.json({ shop: sanitize(req.shop) });
}

module.exports = { register, sendOtp, verifyOtp, me };
