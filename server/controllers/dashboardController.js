const { Op } = require('sequelize');
const { Customer, Transaction, Product } = require('../models');

async function getDashboard(req, res, next) {
  try {
    const shopId = req.shop.id;
    const startOfToday = new Date(new Date().toDateString());

    const customers = await Customer.findAll({ where: { shopId } });
    const totalPending = customers.reduce((sum, c) => sum + Number(c.balance), 0);
    const overdueCount = customers.filter(
      (c) => Number(c.balance) > 0 && c.dueDate && new Date(c.dueDate) < startOfToday
    ).length;

    const todaysCreditTransactions = await Transaction.findAll({
      where: { shopId, type: 'credit', createdAt: { [Op.gte]: startOfToday } },
    });
    const todaysSales = todaysCreditTransactions.reduce((sum, t) => sum + Number(t.amount), 0);

    const products = await Product.findAll({ where: { shopId } });
    const lowStockProducts = products
      .filter((p) => p.stock <= p.lowStockThreshold)
      .map((p) => ({ id: p.id, name: p.name, stock: p.stock, lowStockThreshold: p.lowStockThreshold }));

    const upcomingDues = customers
      .filter((c) => Number(c.balance) > 0 && c.dueDate)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5)
      .map((c) => ({ id: c.id, name: c.name, balance: c.balance, dueDate: c.dueDate }));

    res.json({
      totalPending,
      todaysSales,
      customerCount: customers.length,
      overdueCount,
      lowStockProducts,
      upcomingDues,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboard };
