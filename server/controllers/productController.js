const { Op } = require('sequelize');
const { Product } = require('../models');

async function listProducts(req, res, next) {
  try {
    const { category, search } = req.query;
    const where = { shopId: req.shopId };
    if (category) where.category = category;
    if (search) where.name = { [Op.like]: `%${search}%` };

    const products = await Product.findAll({ where, order: [['createdAt', 'DESC']] });
    res.json(products);
  } catch (err) {
    next(err);
  }
}

async function getProduct(req, res, next) {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, shopId: req.shopId } });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
}

function validateProductBody(body) {
  const { name, price, category, stock } = body;
  if (!name || !category) {
    return 'Name and category are required';
  }
  if (price === undefined || Number.isNaN(Number(price)) || Number(price) < 0) {
    return 'Price must be a non-negative number';
  }
  if (stock === undefined || Number.isNaN(Number(stock)) || Number(stock) < 0) {
    return 'Stock must be a non-negative number';
  }
  return null;
}

async function createProduct(req, res, next) {
  try {
    const error = validateProductBody(req.body);
    if (error) return res.status(400).json({ message: error });

    const product = await Product.create({ ...req.body, shopId: req.shop.id, description: req.body.description || '' });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, shopId: req.shop.id } });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const error = validateProductBody({ ...product.toJSON(), ...req.body });
    if (error) return res.status(400).json({ message: error });

    await product.update(req.body);
    res.json(product);
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findOne({ where: { id: req.params.id, shopId: req.shop.id } });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    await product.destroy();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct };
