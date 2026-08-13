const { PaymentRequest, Customer } = require('../models');

async function submitPaymentRequest(req, res, next) {
  try {
    const { requestedDate, reason, transactionId } = req.body;
    if (!requestedDate) return res.status(400).json({ message: 'Requested date is required' });
    if (new Date(requestedDate) < new Date(new Date().toDateString())) {
      return res.status(400).json({ message: 'Requested date cannot be in the past' });
    }

    const paymentRequest = await PaymentRequest.create({
      customerId: req.customer.id,
      transactionId: transactionId || null,
      originalDate: req.customer.dueDate,
      requestedDate,
      reason: reason || '',
    });
    res.status(201).json(paymentRequest);
  } catch (err) {
    next(err);
  }
}

async function listPaymentRequests(req, res, next) {
  try {
    const customers = await Customer.findAll({ where: { shopId: req.shop.id }, attributes: ['id', 'name'] });
    const customerIds = customers.map((c) => c.id);
    const nameById = Object.fromEntries(customers.map((c) => [c.id, c.name]));

    const requests = await PaymentRequest.findAll({
      where: { customerId: customerIds },
      order: [['createdAt', 'DESC']],
    });
    res.json(requests.map((r) => ({ ...r.toJSON(), customerName: nameById[r.customerId] || 'Unknown' })));
  } catch (err) {
    next(err);
  }
}

async function reviewPaymentRequest(req, res, next) {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const paymentRequest = await PaymentRequest.findByPk(req.params.id);
    if (!paymentRequest) return res.status(404).json({ message: 'Payment request not found' });

    const customer = await Customer.findOne({ where: { id: paymentRequest.customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Payment request not found' });

    paymentRequest.status = status;
    await paymentRequest.save();

    if (status === 'approved') {
      customer.dueDate = paymentRequest.requestedDate;
      await customer.save();
    }

    res.json(paymentRequest);
  } catch (err) {
    next(err);
  }
}

module.exports = { submitPaymentRequest, listPaymentRequests, reviewPaymentRequest };
