import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { api } from '../api/client';

export default function CustomerPay() {
  const { token } = useCustomerAuth();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get('/customer-auth/me', token)
      .then((res) => {
        setData(res);
        setAmount(String(res.customer.balance));
      })
      .catch((err) => setError(err.message));
  }, [token]);

  if (error && !data) return <p className="error-banner">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const balance = Number(data.customer.balance);

  async function handleConfirmPayment(e) {
    e.preventDefault();
    setError('');
    const amt = Number(amount);
    if (!amt || amt <= 0 || amt > balance) {
      setError('Enter a valid amount up to your outstanding balance');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/transactions/pay', { amount: amt }, token);
      setSuccess('Payment recorded! Your balance has been updated.');
      setTimeout(() => navigate('/home'), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (balance <= 0) {
    return (
      <section>
        <h1>Pay via UPI</h1>
        <p className="success-banner">You have no outstanding balance right now.</p>
      </section>
    );
  }

  return (
    <section style={{ textAlign: 'center' }}>
      <h1>Pay via UPI</h1>
      <p style={{ color: 'var(--color-muted)' }}>Scan the shop's UPI QR to pay, then confirm below.</p>

      <div className="form-card" style={{ maxWidth: 320 }}>
        <svg viewBox="0 0 120 120" width="160" height="160" style={{ margin: '0 auto', display: 'block' }}>
          <rect width="120" height="120" fill="white" stroke="var(--color-border)" />
          {Array.from({ length: 8 }).map((_, row) =>
            Array.from({ length: 8 }).map((_, col) => (
              (row + col) % 3 === 0 && (
                <rect key={`${row}-${col}`} x={row * 14 + 4} y={col * 14 + 4} width="10" height="10" fill="var(--color-text)" />
              )
            ))
          )}
        </svg>
        <p style={{ fontWeight: 700, marginTop: '0.5rem' }}>₹{balance.toFixed(2)} outstanding</p>
      </div>

      <form onSubmit={handleConfirmPayment} className="form-card" style={{ maxWidth: 320 }}>
        {error && <p className="error-banner">{error}</p>}
        {success && <p className="success-banner">{success}</p>}
        <div className="form-field">
          <label htmlFor="amount">Amount to pay</label>
          <input id="amount" type="number" min="0" max={balance} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Confirming...' : "I've completed payment"}
        </button>
      </form>
    </section>
  );
}
