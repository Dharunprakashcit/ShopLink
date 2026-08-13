import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { api } from '../api/client';

function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export default function CustomerRequestExtension() {
  const { token } = useCustomerAuth();
  const navigate = useNavigate();

  const [requestedDate, setRequestedDate] = useState(addDays(7));
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!requestedDate) {
      setError('Select a requested date');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/payment-requests', { requestedDate, reason }, token);
      navigate('/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Request More Time to Pay</h1>
      <form onSubmit={handleSubmit} className="form-card">
        {error && <p className="error-banner">{error}</p>}

        <div className="form-field">
          <label htmlFor="requestedDate">New due date</label>
          <input id="requestedDate" type="date" value={requestedDate} onChange={(e) => setRequestedDate(e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="reason">Reason (optional)</label>
          <textarea id="reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit request'}
        </button>
      </form>
    </section>
  );
}
