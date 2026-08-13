const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const { register, sendOtp, verifyOtp, me } = require('../controllers/shopAuthController');

const router = express.Router();

router.post('/register', register);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.get('/me', shopAuth, me);

module.exports = router;
