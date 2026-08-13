const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const customerAuth = require('../middleware/customerAuth');
const {
  submitRefundRequest,
  myRefundRequests,
  listRefundRequests,
  reviewRefundRequest,
} = require('../controllers/refundRequestController');

const router = express.Router();

router.post('/', customerAuth, submitRefundRequest);
router.get('/mine', customerAuth, myRefundRequests);
router.get('/', shopAuth, listRefundRequests);
router.put('/:id/status', shopAuth, reviewRefundRequest);

module.exports = router;
