const express = require('express');
const customerAuth = require('../middleware/customerAuth');
const { sendOtp, verifyOtp, me } = require('../controllers/customerAuthController');

const router = express.Router();

router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.get('/me', customerAuth, me);

module.exports = router;
