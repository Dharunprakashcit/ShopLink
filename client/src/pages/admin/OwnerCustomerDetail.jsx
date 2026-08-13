import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';
import { api } from '../../api/client';

export default function OwnerCustomerDetail() {
  const { id } = useParams();
  const { token } = useShopAuth();

  const [customer, setCustomer] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [error, setError] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderStatus, setReminderStatus] = useState('');
  const [sending, setSending] = useState(false);

  function load() {
    api.get(`/customers/${id}`, token).then(setCustomer).catch((err) => setError(err.message));
    api.get(`/transactions/customer/${id}`, token).then(setTransactions).catch((err) => setError(err.message));
  }

  useEffect(load, [id, token]);

  async function handleSendReminder(e) {
    e.preventDefault();
    if (!reminderMessage.trim()) return;
    setSending(true);
    setReminderStatus('');
    try {
      await api.post('/reminders', { customerId: id, message: reminderMessage }, token);
      setReminderStatus('Reminder recorded (no SMS/WhatsApp gateway configured for this demo).');
      setReminderMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (error) return <p className="error-banner">{error}</p>;
  if (!customer) return <p>Loading...</p>;

  const creditPct = customer.creditLimit
    ? Math.min(100, (Number(customer.balance) / Number(customer.creditLimit)) * 100)
    : null;

  return (
    <section>
      <h1>{customer.name}</h1>
      <p style={{ color: 'var(--color-muted)' }}>
        {customer.phone} · {customer.type} · Member since {new Date(customer.memberSince).toLocaleDateString()}
      </p>

      <div className="form-card">
        <div className="summary-row">
          <span>Outstanding balance</span>
          <strong>₹{Number(customer.balance).toFixed(2)}</strong>
        </div>
        {customer.creditLimit !== null && (
          <div className="summary-row">
            <span>Credit limit</span>
            <span>₹{Number(customer.creditLimit).toFixed(2)}</span>
          </div>
        )}
        {customer.dueDate && (
          <div className="summary-row">
            <span>Due date</span>
            <span>{new Date(customer.dueDate).toLocaleDateString()}</span>
          </div>
        )}
        <div className="summary-row">
          <span>Status</span>
          <span style={{ textTransform: 'capitalize' }}>{customer.status}</span>
        </div>
        {creditPct !== null && (
          <div style={{ marginTop: '0.5rem', background: 'var(--color-border)', borderRadius: 6, height: 8, overflow: 'hidden' }}>
            <div style={{ width: `${creditPct}%`, background: creditPct > 80 ? 'var(--color-danger)' : 'var(--color-primary)', height: '100%' }} />
          </div>
        )}
      </div>

      <nav className="admin-tabs">
        <Link to={`/admin/bill/new?customerId=${id}`}>+ New Bill</Link>
        <Link to={`/admin/payment/new?customerId=${id}`}>+ Record Payment</Link>
      </nav>

      <form onSubmit={handleSendReminder} className="form-card">
        <h2>Send reminder</h2>
        {reminderStatus && <p className="success-banner">{reminderStatus}</p>}
        <div className="form-field">
          <label htmlFor="reminderMessage">Message</label>
          <textarea
            id="reminderMessage"
            rows={2}
            value={reminderMessage}
            onChange={(e) => setReminderMessage(e.target.value)}
            placeholder={`Dear ${customer.name}, your payment of ₹${Number(customer.balance).toFixed(2)} is due.`}
          />
        </div>
        <button className="btn" type="submit" disabled={sending}>
          {sending ? 'Sending...' : 'Send reminder'}
        </button>
      </form>

      <h2>Transaction history</h2>
      {transactions.length === 0 ? (
        <p>No transactions yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Details</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td style={{ textTransform: 'capitalize', color: t.type === 'credit' ? 'var(--color-danger)' : 'var(--color-success)' }}>
                    {t.type}
                  </td>
                  <td>
                    {t.type === 'credit'
                      ? (t.items || []).map((i) => `${i.name} x${i.quantity}`).join(', ')
                      : `via ${t.paymentMethod || 'Cash'}`}
                  </td>
                  <td>₹{Number(t.amount).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
