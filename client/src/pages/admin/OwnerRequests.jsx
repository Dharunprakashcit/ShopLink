import { useEffect, useState } from 'react';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';
import { api } from '../../api/client';

export default function OwnerRequests() {
  const { token } = useShopAuth();
  const [feedback, setFeedback] = useState([]);
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [refundRequests, setRefundRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    Promise.all([api.get('/feedback', token), api.get('/payment-requests', token), api.get('/refund-requests', token)])
      .then(([fb, pr, rr]) => {
        setFeedback(fb);
        setPaymentRequests(pr);
        setRefundRequests(rr);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  async function reviewRequest(id, status) {
    try {
      await api.put(`/payment-requests/${id}/status`, { status }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function reviewRefund(id, status) {
    try {
      await api.put(`/refund-requests/${id}/status`, { status }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function markFeedback(id, status) {
    try {
      await api.put(`/feedback/${id}/status`, { status }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading...</p>;

  return (
    <section>
      <h1>Requests</h1>
      {error && <p className="error-banner">{error}</p>}

      <h2>Refund requests</h2>
      {refundRequests.length === 0 ? (
        <p>No refund requests.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Amount</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {refundRequests.map((r) => (
                <tr key={r.id}>
                  <td>{r.customerName}</td>
                  <td>₹{Number(r.amount).toFixed(2)}</td>
                  <td>{r.reason}</td>
                  <td style={{ textTransform: 'capitalize' }}>{r.status}</td>
                  <td>
                    {r.status === 'pending' && (
                      <>
                        <button type="button" className="link-button" onClick={() => reviewRefund(r.id, 'approved')}>
                          Approve
                        </button>{' '}
                        <button type="button" className="link-button" style={{ color: 'var(--color-danger)' }} onClick={() => reviewRefund(r.id, 'rejected')}>
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Payment date extension requests</h2>
      {paymentRequests.length === 0 ? (
        <p>No extension requests.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Requested date</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paymentRequests.map((r) => (
                <tr key={r.id}>
                  <td>{r.customerName}</td>
                  <td>{new Date(r.requestedDate).toLocaleDateString()}</td>
                  <td>{r.reason}</td>
                  <td style={{ textTransform: 'capitalize' }}>{r.status}</td>
                  <td>
                    {r.status === 'pending' && (
                      <>
                        <button type="button" className="link-button" onClick={() => reviewRequest(r.id, 'approved')}>
                          Approve
                        </button>{' '}
                        <button type="button" className="link-button" style={{ color: 'var(--color-danger)' }} onClick={() => reviewRequest(r.id, 'rejected')}>
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Customer feedback</h2>
      {feedback.length === 0 ? (
        <p>No feedback yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Type</th>
                <th>Message</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {feedback.map((f) => (
                <tr key={f.id}>
                  <td>{f.customerName}</td>
                  <td>{f.type}</td>
                  <td>{f.message}</td>
                  <td style={{ textTransform: 'capitalize' }}>{f.status}</td>
                  <td>
                    {f.status === 'pending' && (
                      <button type="button" className="link-button" onClick={() => markFeedback(f.id, 'resolved')}>
                        Mark resolved
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
