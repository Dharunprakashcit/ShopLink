const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const { getDashboard } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/', shopAuth, getDashboard);

module.exports = router;
