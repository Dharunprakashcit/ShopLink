import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { api } from '../api/client';

function statusInfo(customer) {
  if (Number(customer.balance) <= 0) return { label: 'Paid', color: 'var(--color-success)' };
  if (customer.dueDate && new Date(customer.dueDate) < new Date(new Date().toDateString())) {
    return { label: 'Overdue', color: 'var(--color-danger)' };
  }
  return { label: 'Payment Due', color: '#d97706' };
}

function isSameMonth(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export default function CustomerHome() {
  const { token } = useCustomerAuth();
  const [data, setData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/customer-auth/me', token), api.get('/transactions/mine', token)])
      .then(([me, txns]) => {
        setData(me);
        setTransactions(txns);
      })
      .catch((err) => setError(err.message));
  }, [token]);

  if (error) return <p className="error-banner">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const { customer, shopName } = data;
  const status = statusInfo(customer);

  const paidThisMonth = transactions
    .filter((t) => t.type === 'payment' && isSameMonth(t.createdAt))
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const recentActivity = transactions.slice(0, 5);

  return (
    <section>
      <p style={{ color: 'var(--color-muted)', margin: '0 0 0.25rem' }}>{shopName}</p>
      <h1 style={{ margin: 0 }}>Welcome, {customer.name}</h1>

      <div className="balance-card">
        <span className="status-badge">{status.label}</span>
        <p className="balance-label">Outstanding Balance</p>
        <p className="balance-amount">₹{Number(customer.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
        <div className="balance-meta">
          <span>
            {customer.dueDate && Number(customer.balance) > 0
              ? `Due date: ${new Date(customer.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`
              : 'No dues right now'}
          </span>
          <span>{shopName}</span>
        </div>
      </div>

      <div className="quick-actions">
        <Link to="/pay">Pay Now</Link>
        <Link to="/history">View History</Link>
        <Link to="/refund" className="danger">
          Refund
        </Link>
        <Link to="/feedback">Feedback</Link>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <p className="stat-label">Paid this month</p>
          <p className="stat-value">₹{paidThisMonth.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Transactions</p>
          <p className="stat-value">{transactions.length}</p>
        </div>
      </div>

      <h2 style={{ fontSize: '0.95rem', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
        Recent Activity
      </h2>
      <div className="form-card" style={{ margin: 0 }}>
        {recentActivity.length === 0 ? (
          <p style={{ color: 'var(--color-muted)' }}>No activity yet.</p>
        ) : (
          recentActivity.map((t) => (
            <div className="activity-row" key={t.id}>
              <span>
                {t.type === 'credit' ? (t.items || []).map((i) => i.name).join(', ') || 'Purchase' : `Payment via ${t.paymentMethod || 'Cash'}`}
              </span>
              <span style={{ color: t.type === 'credit' ? 'var(--color-danger)' : 'var(--color-success)', fontWeight: 600 }}>
                {t.type === 'credit' ? '+' : '-'}₹{Number(t.amount).toFixed(2)}
              </span>
            </div>
          ))
        )}
      </div>

      {Number(customer.balance) > 0 && (
        <p style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <Link to="/request-extension">Need more time to pay?</Link>
        </p>
      )}
    </section>
  );
}
