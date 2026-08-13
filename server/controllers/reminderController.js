const { Reminder, Customer } = require('../models');

async function createReminder(req, res, next) {
  try {
    const { customerId, message, type } = req.body;
    if (!customerId || !message) return res.status(400).json({ message: 'customerId and message are required' });

    const customer = await Customer.findOne({ where: { id: customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    // No SMS/WhatsApp gateway configured — this simulates "sending" by persisting the reminder record.
    const reminder = await Reminder.create({ customerId, message, type: type || 'due_date' });
    res.status(201).json(reminder);
  } catch (err) {
    next(err);
  }
}

async function listByCustomer(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const reminders = await Reminder.findAll({ where: { customerId: customer.id }, order: [['sentAt', 'DESC']] });
    res.json(reminders);
  } catch (err) {
    next(err);
  }
}

async function myReminders(req, res, next) {
  try {
    const reminders = await Reminder.findAll({ where: { customerId: req.customer.id }, order: [['sentAt', 'DESC']] });
    res.json(reminders);
  } catch (err) {
    next(err);
  }
}

module.exports = { createReminder, listByCustomer, myReminders };
