const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class Customer extends Model {}

Customer.init(
  {
    name: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING(15), allowNull: false },
    type: { type: DataTypes.ENUM('regular', 'onetime'), defaultValue: 'regular' },
    creditLimit: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      get() {
        const val = this.getDataValue('creditLimit');
        return val === null ? null : parseFloat(val);
      },
    },
    balance: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
      get() {
        const val = this.getDataValue('balance');
        return val === null ? 0 : parseFloat(val);
      },
    },
    dueDate: { type: DataTypes.DATEONLY, allowNull: true },
    address: { type: DataTypes.STRING, defaultValue: '' },
    memberSince: { type: DataTypes.DATEONLY, defaultValue: DataTypes.NOW },
    otpCode: { type: DataTypes.STRING, allowNull: true },
    otpExpiresAt: { type: DataTypes.DATE, allowNull: true },
  },
  { sequelize, modelName: 'Customer', tableName: 'customers' }
);

module.exports = Customer;
