function normalizePhone(phone) {
  const digits = String(phone ?? '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function isValidPhone(phone) {
  return /^\d{10}$/.test(normalizePhone(phone));
}

module.exports = { normalizePhone, isValidPhone };
