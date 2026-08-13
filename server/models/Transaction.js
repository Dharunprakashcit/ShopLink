const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class Transaction extends Model {}

Transaction.init(
  {
    type: { type: DataTypes.ENUM('credit', 'payment'), allowNull: false },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 },
      get() {
        const val = this.getDataValue('amount');
        return val === null ? null : parseFloat(val);
      },
    },
    dueDate: { type: DataTypes.DATEONLY, allowNull: true },
    items: { type: DataTypes.JSON, allowNull: true },
    note: { type: DataTypes.STRING, defaultValue: '' },
    paymentMethod: { type: DataTypes.STRING, allowNull: true },
  },
  { sequelize, modelName: 'Transaction', tableName: 'transactions' }
);

module.exports = Transaction;
