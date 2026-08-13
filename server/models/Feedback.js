const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class Feedback extends Model {}

Feedback.init(
  {
    type: { type: DataTypes.ENUM('Refund', 'Suggestion', 'Issue', 'Other'), defaultValue: 'Other' },
    message: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, defaultValue: 'pending' },
  },
  { sequelize, modelName: 'Feedback', tableName: 'feedback' }
);

module.exports = Feedback;
