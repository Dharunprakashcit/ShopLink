const { Feedback, Customer } = require('../models');

const VALID_TYPES = ['Refund', 'Suggestion', 'Issue', 'Other'];

async function submitFeedback(req, res, next) {
  try {
    const { type, message } = req.body;
    if (!message || !message.trim()) return res.status(400).json({ message: 'Message is required' });
    const feedback = await Feedback.create({
      customerId: req.customer.id,
      type: VALID_TYPES.includes(type) ? type : 'Other',
      message,
    });
    res.status(201).json(feedback);
  } catch (err) {
    next(err);
  }
}

async function listFeedback(req, res, next) {
  try {
    const customers = await Customer.findAll({ where: { shopId: req.shop.id }, attributes: ['id', 'name'] });
    const customerIds = customers.map((c) => c.id);
    const nameById = Object.fromEntries(customers.map((c) => [c.id, c.name]));

    const feedback = await Feedback.findAll({
      where: { customerId: customerIds },
      order: [['createdAt', 'DESC']],
    });
    res.json(feedback.map((f) => ({ ...f.toJSON(), customerName: nameById[f.customerId] || 'Unknown' })));
  } catch (err) {
    next(err);
  }
}

async function updateFeedbackStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: 'Status is required' });

    const feedback = await Feedback.findByPk(req.params.id);
    if (!feedback) return res.status(404).json({ message: 'Feedback not found' });

    const customer = await Customer.findOne({ where: { id: feedback.customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Feedback not found' });

    feedback.status = status;
    await feedback.save();
    res.json(feedback);
  } catch (err) {
    next(err);
  }
}

module.exports = { submitFeedback, listFeedback, updateFeedbackStatus };
