const { Transaction, Customer, Product } = require('../models');

const MIN_DUE_DAYS = 7;
const DEFAULT_ORDER_DUE_DAYS = 30;

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

function toDateOnly(d) {
  return d.toISOString().slice(0, 10);
}

/** Validates items against stock + the customer's credit limit, decrements stock, and returns the bill line items + total. */
async function buildBillItems(shopId, customer, items, extraAmount = 0) {
  if (!Array.isArray(items) || items.length === 0) {
    throw Object.assign(new Error('Order must contain at least one item'), { status: 400 });
  }

  const billItems = [];
  let total = 0;

  for (const { productId, quantity } of items) {
    if (!productId || !quantity || quantity < 1) {
      throw Object.assign(new Error('Each item needs a productId and a quantity of at least 1'), { status: 400 });
    }
    const product = await Product.findOne({ where: { id: productId, shopId } });
    if (!product) throw Object.assign(new Error(`Product ${productId} not found`), { status: 400 });
    if (product.stock < quantity) {
      throw Object.assign(new Error(`Not enough stock for ${product.name}`), { status: 400 });
    }

    billItems.push({ productId: product.id, name: product.name, price: product.price, quantity });
    total += Number(product.price) * quantity;
  }

  if (customer.creditLimit !== null && customer.creditLimit !== undefined) {
    if (Number(customer.balance) + extraAmount + total > Number(customer.creditLimit)) {
      throw Object.assign(new Error('This order would exceed your credit limit'), { status: 400 });
    }
  }

  for (const item of billItems) {
    const product = await Product.findByPk(item.productId);
    product.stock -= item.quantity;
    await product.save();
  }

  return { billItems, total };
}

async function createCreditBill(req, res, next) {
  try {
    const { customerId, items, dueDate, note } = req.body;

    if (!customerId) return res.status(400).json({ message: 'customerId is required' });
    if (!dueDate) return res.status(400).json({ message: 'Due date is required' });
    if (new Date(dueDate) < daysFromNow(MIN_DUE_DAYS - 1)) {
      return res.status(400).json({ message: `Due date must be at least ${MIN_DUE_DAYS} days out` });
    }

    const customer = await Customer.findOne({ where: { id: customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const { billItems, total } = await buildBillItems(req.shop.id, customer, items);

    const transaction = await Transaction.create({
      shopId: req.shop.id,
      customerId: customer.id,
      type: 'credit',
      amount: total,
      dueDate,
      items: billItems,
      note: note || '',
    });

    customer.balance = Number(customer.balance) + total;
    customer.dueDate = dueDate;
    await customer.save();

    res.status(201).json(transaction);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
}

async function placeOrder(req, res, next) {
  try {
    const { items, note } = req.body;
    const customer = req.customer;

    const { billItems, total } = await buildBillItems(customer.shopId, customer, items);

    const dueDate = toDateOnly(daysFromNow(DEFAULT_ORDER_DUE_DAYS));

    const transaction = await Transaction.create({
      shopId: customer.shopId,
      customerId: customer.id,
      type: 'credit',
      amount: total,
      dueDate,
      items: billItems,
      note: note || 'Self-placed order',
    });

    customer.balance = Number(customer.balance) + total;
    customer.dueDate = dueDate;
    await customer.save();

    res.status(201).json(transaction);
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
}

async function recordPayment(req, res, next) {
  try {
    const { customerId, amount, paymentMethod, note } = req.body;
    if (!customerId) return res.status(400).json({ message: 'customerId is required' });
    if (!amount || Number(amount) <= 0) return res.status(400).json({ message: 'Amount must be greater than zero' });

    const customer = await Customer.findOne({ where: { id: customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    if (Number(amount) > Number(customer.balance)) {
      return res.status(400).json({ message: 'Payment amount cannot exceed the outstanding balance' });
    }

    const transaction = await Transaction.create({
      shopId: req.shop.id,
      customerId: customer.id,
      type: 'payment',
      amount: Number(amount),
      paymentMethod: paymentMethod || 'Cash',
      note: note || '',
    });

    customer.balance = Number(customer.balance) - Number(amount);
    if (customer.balance <= 0) customer.dueDate = null;
    await customer.save();

    res.status(201).json(transaction);
  } catch (err) {
    next(err);
  }
}

async function payFromPortal(req, res, next) {
  try {
    const customer = req.customer;
    const balance = Number(customer.balance);
    if (balance <= 0) return res.status(400).json({ message: 'No outstanding balance to pay' });

    const requestedAmount = req.body.amount !== undefined ? Number(req.body.amount) : balance;
    if (!requestedAmount || requestedAmount <= 0 || requestedAmount > balance) {
      return res.status(400).json({ message: 'Enter a valid amount up to your outstanding balance' });
    }

    const transaction = await Transaction.create({
      shopId: customer.shopId,
      customerId: customer.id,
      type: 'payment',
      amount: requestedAmount,
      paymentMethod: 'UPI',
      note: 'Paid by customer via portal',
    });

    customer.balance = balance - requestedAmount;
    if (customer.balance <= 0) customer.dueDate = null;
    await customer.save();

    res.status(201).json(transaction);
  } catch (err) {
    next(err);
  }
}

async function listByCustomer(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.customerId, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const transactions = await Transaction.findAll({
      where: { customerId: customer.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(transactions);
  } catch (err) {
    next(err);
  }
}

async function myTransactions(req, res, next) {
  try {
    const transactions = await Transaction.findAll({
      where: { customerId: req.customer.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(transactions);
  } catch (err) {
    next(err);
  }
}

module.exports = { createCreditBill, placeOrder, recordPayment, payFromPortal, listByCustomer, myTransactions };
