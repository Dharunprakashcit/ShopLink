const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/db');

class Reminder extends Model {}

Reminder.init(
  {
    message: { type: DataTypes.STRING, allowNull: false },
    sentAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    type: { type: DataTypes.STRING, defaultValue: 'due_date' },
    status: { type: DataTypes.STRING, defaultValue: 'sent' },
  },
  { sequelize, modelName: 'Reminder', tableName: 'reminders' }
);

module.exports = Reminder;
