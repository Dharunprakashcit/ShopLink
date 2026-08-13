const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const customerAuth = require('../middleware/customerAuth');
const { createReminder, listByCustomer, myReminders } = require('../controllers/reminderController');

const router = express.Router();

router.post('/', shopAuth, createReminder);
router.get('/customer/:customerId', shopAuth, listByCustomer);
router.get('/mine', customerAuth, myReminders);

module.exports = router;
