const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const customerAuth = require('../middleware/customerAuth');
const {
  submitPaymentRequest,
  listPaymentRequests,
  reviewPaymentRequest,
} = require('../controllers/paymentRequestController');

const router = express.Router();

router.post('/', customerAuth, submitPaymentRequest);
router.get('/', shopAuth, listPaymentRequests);
router.put('/:id/status', shopAuth, reviewPaymentRequest);

module.exports = router;
