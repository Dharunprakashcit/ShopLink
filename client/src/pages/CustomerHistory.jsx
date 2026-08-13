import { useEffect, useState } from 'react';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { api } from '../api/client';

export default function CustomerHistory() {
  const { token } = useCustomerAuth();
  const [transactions, setTransactions] = useState([]);
  const [tab, setTab] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/transactions/mine', token)
      .then(setTransactions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error-banner">{error}</p>;

  const filtered = transactions.filter((t) => tab === 'all' || t.type === (tab === 'purchases' ? 'credit' : 'payment'));

  return (
    <section>
      <h1>Purchase History</h1>
      <div className="admin-tabs">
        <button type="button" className={tab === 'all' ? 'btn' : 'btn btn-secondary'} onClick={() => setTab('all')}>
          All
        </button>
        <button type="button" className={tab === 'purchases' ? 'btn' : 'btn btn-secondary'} onClick={() => setTab('purchases')}>
          Purchases
        </button>
        <button type="button" className={tab === 'payments' ? 'btn' : 'btn btn-secondary'} onClick={() => setTab('payments')}>
          Payments
        </button>
      </div>

      {filtered.length === 0 ? (
        <p>No transactions found.</p>
      ) : (
        filtered.map((t) => (
          <div key={t.id} className="form-card" style={{ maxWidth: 560 }}>
            <div className="summary-row">
              <strong style={{ color: t.type === 'credit' ? 'var(--color-danger)' : 'var(--color-success)' }}>
                {t.type === 'credit' ? 'Purchase' : 'Payment'}
              </strong>
              <span>{new Date(t.createdAt).toLocaleDateString()}</span>
            </div>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
              {t.type === 'credit' ? (t.items || []).map((i) => `${i.name} x${i.quantity}`).join(', ') : `via ${t.paymentMethod || 'Cash'}`}
            </p>
            <div className="summary-row total">
              <span>Amount</span>
              <span style={{ color: t.type === 'credit' ? 'var(--color-danger)' : 'var(--color-success)' }}>
                {t.type === 'credit' ? '+' : '-'}₹{Number(t.amount).toFixed(2)}
              </span>
            </div>
          </div>
        ))
      )}
    </section>
  );
}
