const bcrypt = require('bcryptjs');

const OTP_TTL_MS = 5 * 60 * 1000;

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function hashOtp(otp) {
  return bcrypt.hash(otp, 10);
}

async function verifyOtpHash(otp, hash) {
  if (!hash) return false;
  return bcrypt.compare(otp, hash);
}

function otpExpiry() {
  return new Date(Date.now() + OTP_TTL_MS);
}

function isExpired(expiresAt) {
  return !expiresAt || new Date(expiresAt).getTime() < Date.now();
}

module.exports = { generateOtp, hashOtp, verifyOtpHash, otpExpiry, isExpired };
