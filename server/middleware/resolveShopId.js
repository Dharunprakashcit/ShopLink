function resolveShopId(req, res, next) {
  req.shopId = req.shop ? req.shop.id : req.customer ? req.customer.shopId : null;
  if (!req.shopId) return res.status(401).json({ message: 'Not authenticated' });
  next();
}

module.exports = resolveShopId;
