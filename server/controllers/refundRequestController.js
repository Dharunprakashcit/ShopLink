const { RefundRequest, Transaction, Customer } = require('../models');

async function submitRefundRequest(req, res, next) {
  try {
    const { transactionId, amount, reason } = req.body;
    if (!transactionId) return res.status(400).json({ message: 'transactionId is required' });
    if (!amount || Number(amount) <= 0) return res.status(400).json({ message: 'Amount must be greater than zero' });

    const transaction = await Transaction.findOne({
      where: { id: transactionId, customerId: req.customer.id, type: 'credit' },
    });
    if (!transaction) return res.status(404).json({ message: 'Purchase not found on your account' });

    if (Number(amount) > Number(transaction.amount)) {
      return res.status(400).json({ message: 'Refund amount cannot exceed the original purchase amount' });
    }

    const refundRequest = await RefundRequest.create({
      customerId: req.customer.id,
      transactionId: transaction.id,
      amount: Number(amount),
      reason: reason || '',
    });
    res.status(201).json(refundRequest);
  } catch (err) {
    next(err);
  }
}

async function myRefundRequests(req, res, next) {
  try {
    const requests = await RefundRequest.findAll({
      where: { customerId: req.customer.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(requests);
  } catch (err) {
    next(err);
  }
}

async function listRefundRequests(req, res, next) {
  try {
    const customers = await Customer.findAll({ where: { shopId: req.shop.id }, attributes: ['id', 'name'] });
    const customerIds = customers.map((c) => c.id);
    const nameById = Object.fromEntries(customers.map((c) => [c.id, c.name]));

    const requests = await RefundRequest.findAll({
      where: { customerId: customerIds },
      order: [['createdAt', 'DESC']],
    });
    res.json(requests.map((r) => ({ ...r.toJSON(), customerName: nameById[r.customerId] || 'Unknown' })));
  } catch (err) {
    next(err);
  }
}

async function reviewRefundRequest(req, res, next) {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const refundRequest = await RefundRequest.findByPk(req.params.id);
    if (!refundRequest) return res.status(404).json({ message: 'Refund request not found' });

    const customer = await Customer.findOne({ where: { id: refundRequest.customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Refund request not found' });

    if (refundRequest.status !== 'pending') {
      return res.status(400).json({ message: 'This request has already been reviewed' });
    }

    refundRequest.status = status;
    await refundRequest.save();

    if (status === 'approved') {
      customer.balance = Math.max(0, Number(customer.balance) - Number(refundRequest.amount));
      if (customer.balance <= 0) customer.dueDate = null;
      await customer.save();
    }

    res.json(refundRequest);
  } catch (err) {
    next(err);
  }
}

module.exports = { submitRefundRequest, myRefundRequests, listRefundRequests, reviewRefundRequest };
