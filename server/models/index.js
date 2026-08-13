const Shop = require('./Shop');
const Customer = require('./Customer');
const Product = require('./Product');
const Transaction = require('./Transaction');
const Reminder = require('./Reminder');
const Feedback = require('./Feedback');
const PaymentRequest = require('./PaymentRequest');
const RefundRequest = require('./RefundRequest');

Shop.hasMany(Customer, { foreignKey: 'shopId', as: 'customers' });
Customer.belongsTo(Shop, { foreignKey: 'shopId', as: 'shop' });

Shop.hasMany(Product, { foreignKey: 'shopId', as: 'products' });
Product.belongsTo(Shop, { foreignKey: 'shopId', as: 'shop' });

Shop.hasMany(Transaction, { foreignKey: 'shopId', as: 'transactions' });
Transaction.belongsTo(Shop, { foreignKey: 'shopId', as: 'shop' });

Customer.hasMany(Transaction, { foreignKey: 'customerId', as: 'transactions' });
Transaction.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

Customer.hasMany(Reminder, { foreignKey: 'customerId', as: 'reminders' });
Reminder.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

Customer.hasMany(Feedback, { foreignKey: 'customerId', as: 'feedbackEntries' });
Feedback.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

Customer.hasMany(PaymentRequest, { foreignKey: 'customerId', as: 'paymentRequests' });
PaymentRequest.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

Transaction.hasMany(PaymentRequest, { foreignKey: 'transactionId', as: 'paymentRequests' });
PaymentRequest.belongsTo(Transaction, { foreignKey: 'transactionId', as: 'transaction' });

Customer.hasMany(RefundRequest, { foreignKey: 'customerId', as: 'refundRequests' });
RefundRequest.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

Transaction.hasMany(RefundRequest, { foreignKey: 'transactionId', as: 'refundRequests' });
RefundRequest.belongsTo(Transaction, { foreignKey: 'transactionId', as: 'transaction' });

module.exports = { Shop, Customer, Product, Transaction, Reminder, Feedback, PaymentRequest, RefundRequest };
