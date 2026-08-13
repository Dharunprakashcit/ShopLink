import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';
import { api } from '../../api/client';

export default function OwnerRecordPayment() {
  const { token } = useShopAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState(searchParams.get('customerId') || '');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Cash');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/customers', token).then(setCustomers).catch((err) => setError(err.message));
  }, [token]);

  const selectedCustomer = customers.find((c) => c.id === Number(customerId));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!customerId) return setError('Select a customer');
    if (!amount || Number(amount) <= 0) return setError('Enter a valid amount');

    setSubmitting(true);
    try {
      await api.post('/transactions/payment', { customerId: Number(customerId), amount: Number(amount), paymentMethod: method, note }, token);
      navigate(`/admin/customers/${customerId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Record Payment</h1>
      <form onSubmit={handleSubmit} className="form-card">
        {error && <p className="error-banner">{error}</p>}

        <div className="form-field">
          <label htmlFor="customer">Customer</label>
          <select id="customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — balance ₹{Number(c.balance).toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        {selectedCustomer && (
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
            Outstanding balance: ₹{Number(selectedCustomer.balance).toFixed(2)}
          </p>
        )}

        <div className="form-field">
          <label htmlFor="amount">Amount</label>
          <input id="amount" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="method">Payment method</label>
          <select id="method" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="note">Note (optional)</label>
          <input id="note" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Recording...' : 'Record Payment'}
        </button>
      </form>
    </section>
  );
}
