import { useEffect, useState } from 'react';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { api } from '../api/client';

export default function CustomerRefund() {
  const { token } = useCustomerAuth();

  const [purchases, setPurchases] = useState([]);
  const [requests, setRequests] = useState([]);
  const [transactionId, setTransactionId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    Promise.all([api.get('/transactions/mine', token), api.get('/refund-requests/mine', token)])
      .then(([txns, reqs]) => {
        setPurchases(txns.filter((t) => t.type === 'credit'));
        setRequests(reqs);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  const selectedPurchase = purchases.find((p) => p.id === Number(transactionId));

  function handleSelectPurchase(id) {
    setTransactionId(id);
    const purchase = purchases.find((p) => p.id === Number(id));
    setAmount(purchase ? String(purchase.amount) : '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!transactionId) return setError('Select a purchase to request a refund for');
    if (!amount || Number(amount) <= 0) return setError('Enter a valid refund amount');
    if (selectedPurchase && Number(amount) > Number(selectedPurchase.amount)) {
      return setError('Refund amount cannot exceed the original purchase amount');
    }

    setSubmitting(true);
    try {
      await api.post('/refund-requests', { transactionId: Number(transactionId), amount: Number(amount), reason }, token);
      setSuccess('Refund request submitted — the shop owner will review it.');
      setTransactionId('');
      setAmount('');
      setReason('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading...</p>;

  return (
    <section>
      <h1>Request a Refund</h1>

      <form onSubmit={handleSubmit} className="form-card">
        {error && <p className="error-banner">{error}</p>}
        {success && <p className="success-banner">{success}</p>}

        <div className="form-field">
          <label htmlFor="purchase">Purchase</label>
          <select id="purchase" value={transactionId} onChange={(e) => handleSelectPurchase(e.target.value)}>
            <option value="">Select a purchase</option>
            {purchases.map((p) => (
              <option key={p.id} value={p.id}>
                {new Date(p.createdAt).toLocaleDateString()} — {(p.items || []).map((i) => i.name).join(', ')} (₹{Number(p.amount).toFixed(2)})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="amount">Refund amount</label>
          <input
            id="amount"
            type="number"
            min="0"
            step="0.01"
            max={selectedPurchase ? selectedPurchase.amount : undefined}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="reason">Reason</label>
          <textarea id="reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit refund request'}
        </button>
      </form>

      <h2>Your refund requests</h2>
      {requests.length === 0 ? (
        <p>No refund requests yet.</p>
      ) : (
        requests.map((r) => (
          <div key={r.id} className="form-card" style={{ maxWidth: 480 }}>
            <div className="summary-row">
              <strong style={{ textTransform: 'capitalize' }}>{r.status}</strong>
              <span>{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
            <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>{r.reason}</p>
            <div className="summary-row total">
              <span>Amount</span>
              <span>₹{Number(r.amount).toFixed(2)}</span>
            </div>
          </div>
        ))
      )}
    </section>
  );
}
