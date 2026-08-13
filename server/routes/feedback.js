const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const customerAuth = require('../middleware/customerAuth');
const { submitFeedback, listFeedback, updateFeedbackStatus } = require('../controllers/feedbackController');

const router = express.Router();

router.post('/', customerAuth, submitFeedback);
router.get('/', shopAuth, listFeedback);
router.put('/:id/status', shopAuth, updateFeedbackStatus);

module.exports = router;
