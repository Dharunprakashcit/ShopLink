const express = require('express');
const shopAuth = require('../middleware/shopAuth');
const eitherAuth = require('../middleware/eitherAuth');
const resolveShopId = require('../middleware/resolveShopId');
const {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const router = express.Router();

router.get('/', eitherAuth, resolveShopId, listProducts);
router.get('/:id', eitherAuth, resolveShopId, getProduct);
router.post('/', shopAuth, createProduct);
router.put('/:id', shopAuth, updateProduct);
router.delete('/:id', shopAuth, deleteProduct);

module.exports = router;
