const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class Product extends Model {}

Product.init(
  {
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 },
      get() {
        const val = this.getDataValue('price');
        return val === null ? null : parseFloat(val);
      },
    },
    category: { type: DataTypes.STRING, allowNull: false },
    imageUrl: { type: DataTypes.STRING, defaultValue: '' },
    unit: { type: DataTypes.STRING, defaultValue: 'piece' },
    stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { min: 0 } },
    lowStockThreshold: { type: DataTypes.INTEGER, defaultValue: 5 },
  },
  { sequelize, modelName: 'Product', tableName: 'products' }
);

module.exports = Product;
