const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class PaymentRequest extends Model {}

PaymentRequest.init(
  {
    originalDate: { type: DataTypes.DATEONLY, allowNull: true },
    requestedDate: { type: DataTypes.DATEONLY, allowNull: false },
    reason: { type: DataTypes.STRING, defaultValue: '' },
    status: { type: DataTypes.STRING, defaultValue: 'pending' },
  },
  { sequelize, modelName: 'PaymentRequest', tableName: 'payment_requests' }
);

module.exports = PaymentRequest;
