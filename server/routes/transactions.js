const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const customerAuth = require('../middleware/customerAuth');
const {
  createCreditBill,
  placeOrder,
  recordPayment,
  payFromPortal,
  listByCustomer,
  myTransactions,
} = require('../controllers/transactionController');

const router = express.Router();

router.post('/credit', shopAuth, createCreditBill);
router.post('/payment', shopAuth, recordPayment);
router.get('/customer/:customerId', shopAuth, listByCustomer);

router.post('/order', customerAuth, placeOrder);
router.post('/pay', customerAuth, payFromPortal);
router.get('/mine', customerAuth, myTransactions);

module.exports = router;
