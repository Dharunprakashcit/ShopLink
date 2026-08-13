require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectDB } = require('./config/db');
require('./models');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const shopAuthRoutes = require('./routes/shopAuth');
const customerAuthRoutes = require('./routes/customerAuth');
const customerRoutes = require('./routes/customers');
const productRoutes = require('./routes/products');
const transactionRoutes = require('./routes/transactions');
const dashboardRoutes = require('./routes/dashboard');
const reminderRoutes = require('./routes/reminders');
const feedbackRoutes = require('./routes/feedback');
const paymentRequestRoutes = require('./routes/paymentRequests');
const refundRequestRoutes = require('./routes/refundRequests');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/shop-auth', shopAuthRoutes);
app.use('/api/customer-auth', customerAuthRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/payment-requests', paymentRequestRoutes);
app.use('/api/refund-requests', refundRequestRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MySQL:', err.message);
    process.exit(1);
  });
