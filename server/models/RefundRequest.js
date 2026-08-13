const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class RefundRequest extends Model {}

RefundRequest.init(
  {
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: { min: 0 },
      get() {
        const val = this.getDataValue('amount');
        return val === null ? null : parseFloat(val);
      },
    },
    reason: { type: DataTypes.STRING, defaultValue: '' },
    status: { type: DataTypes.STRING, defaultValue: 'pending' },
  },
  { sequelize, modelName: 'RefundRequest', tableName: 'refund_requests' }
);

module.exports = RefundRequest;
