const { Customer } = require('../models');
const { normalizePhone, isValidPhone } = require('../utils/phone');

function computeStatus(customer) {
  if (Number(customer.balance) <= 0) return 'paid';
  if (customer.dueDate && new Date(customer.dueDate) < new Date(new Date().toDateString())) return 'overdue';
  return 'due';
}

function serialize(customer) {
  return {
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    type: customer.type,
    creditLimit: customer.creditLimit,
    balance: customer.balance,
    dueDate: customer.dueDate,
    address: customer.address,
    memberSince: customer.memberSince,
    status: computeStatus(customer),
  };
}

async function listCustomers(req, res, next) {
  try {
    const customers = await Customer.findAll({ where: { shopId: req.shop.id }, order: [['createdAt', 'DESC']] });
    res.json(customers.map(serialize));
  } catch (err) {
    next(err);
  }
}

async function getCustomer(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json(serialize(customer));
  } catch (err) {
    next(err);
  }
}

async function createCustomer(req, res, next) {
  try {
    const { name, phone, type, creditLimit, address } = req.body;
    if (!name || !phone) return res.status(400).json({ message: 'Name and phone are required' });
    if (!isValidPhone(phone)) return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });
    if (creditLimit !== undefined && creditLimit !== null && creditLimit !== '' && Number(creditLimit) < 0) {
      return res.status(400).json({ message: 'Credit limit must be a non-negative number' });
    }

    const customer = await Customer.create({
      shopId: req.shop.id,
      name,
      phone: normalizePhone(phone),
      type: type === 'onetime' ? 'onetime' : 'regular',
      creditLimit: creditLimit === '' || creditLimit === undefined ? null : Number(creditLimit),
      address: address || '',
    });
    res.status(201).json(serialize(customer));
  } catch (err) {
    next(err);
  }
}

async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const { name, phone, type, creditLimit, address } = req.body;
    if (phone && !isValidPhone(phone)) return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });
    if (creditLimit !== undefined && creditLimit !== null && creditLimit !== '' && Number(creditLimit) < 0) {
      return res.status(400).json({ message: 'Credit limit must be a non-negative number' });
    }

    await customer.update({
      name: name ?? customer.name,
      phone: phone ? normalizePhone(phone) : customer.phone,
      type: type ?? customer.type,
      creditLimit: creditLimit === '' || creditLimit === undefined ? customer.creditLimit : Number(creditLimit),
      address: address ?? customer.address,
    });
    res.json(serialize(customer));
  } catch (err) {
    next(err);
  }
}

async function deleteCustomer(req, res, next) {
  try {
    const customer = await Customer.findOne({ where: { id: req.params.id, shopId: req.shop.id } });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    await customer.destroy();
    res.json({ message: 'Customer deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer, serialize, computeStatus };
