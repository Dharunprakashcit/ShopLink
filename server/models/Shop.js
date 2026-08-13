const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class Shop extends Model {}

Shop.init(
  {
    name: { type: DataTypes.STRING, allowNull: false },
    ownerName: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING(15), allowNull: false, unique: true },
    address: { type: DataTypes.STRING, defaultValue: '' },
    upiId: { type: DataTypes.STRING, defaultValue: '' },
    otpCode: { type: DataTypes.STRING, allowNull: true },
    otpExpiresAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, modelName: 'Shop', tableName: 'shops' }
);

module.exports = Shop;
