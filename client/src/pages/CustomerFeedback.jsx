import { useState } from 'react';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { api } from '../api/client';

export default function CustomerFeedback() {
  const { token } = useCustomerAuth();
  const [type, setType] = useState('Suggestion');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/feedback', { type, message }, token);
      setSuccess('Thanks for your feedback!');
      setMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Feedback</h1>
      <form onSubmit={handleSubmit} className="form-card">
        {error && <p className="error-banner">{error}</p>}
        {success && <p className="success-banner">{success}</p>}

        <div className="form-field">
          <label htmlFor="type">Type</label>
          <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="Suggestion">Suggestion</option>
            <option value="Issue">Issue</option>
            <option value="Refund">Refund request</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="message">Message</label>
          <textarea id="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit feedback'}
        </button>
      </form>
    </section>
  );
}
