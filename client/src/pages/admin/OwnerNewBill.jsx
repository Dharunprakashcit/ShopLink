import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';
import { api } from '../../api/client';

const DUE_DATE_OPTIONS = [7, 15, 30, 45, 60];

function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export default function OwnerNewBill() {
  const { token } = useShopAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState(searchParams.get('customerId') || '');
  const [lines, setLines] = useState([{ productId: '', quantity: 1 }]);
  const [dueDays, setDueDays] = useState(30);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/customers', token).then(setCustomers).catch((err) => setError(err.message));
    api.get('/products', token).then(setProducts).catch((err) => setError(err.message));
  }, [token]);

  function updateLine(index, field, value) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, [field]: value } : l)));
  }

  function addLine() {
    setLines((prev) => [...prev, { productId: '', quantity: 1 }]);
  }

  function removeLine(index) {
    setLines((prev) => prev.filter((_, i) => i !== index));
  }

  const total = lines.reduce((sum, l) => {
    const product = products.find((p) => p.id === Number(l.productId));
    return product ? sum + Number(product.price) * Number(l.quantity || 0) : sum;
  }, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!customerId) return setError('Select a customer');
    const items = lines.filter((l) => l.productId && l.quantity > 0).map((l) => ({ productId: Number(l.productId), quantity: Number(l.quantity) }));
    if (items.length === 0) return setError('Add at least one product');

    setSubmitting(true);
    try {
      await api.post('/transactions/credit', { customerId: Number(customerId), items, dueDate: addDays(dueDays), note }, token);
      navigate(`/admin/customers/${customerId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h1>New Bill</h1>
      <form onSubmit={handleSubmit} className="form-card" style={{ maxWidth: 560 }}>
        {error && <p className="error-banner">{error}</p>}

        <div className="form-field">
          <label htmlFor="customer">Customer</label>
          <select id="customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.phone})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Products</label>
          {lines.map((line, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <select value={line.productId} onChange={(e) => updateLine(i, 'productId', e.target.value)} style={{ flex: 2 }}>
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ₹{Number(p.price).toFixed(2)} ({p.stock} in stock)
                  </option>
                ))}
              </select>
              <input
                type="number"
                min="1"
                value={line.quantity}
                onChange={(e) => updateLine(i, 'quantity', e.target.value)}
                style={{ width: 80, padding: '0.55rem', border: '1px solid #e5e7eb', borderRadius: 6 }}
              />
              {lines.length > 1 && (
                <button type="button" className="link-button" onClick={() => removeLine(i)}>
                  Remove
                </button>
              )}
            </div>
          ))}
          <button type="button" className="btn btn-secondary" onClick={addLine}>
            + Add product
          </button>
        </div>

        <div className="form-field">
          <label>Due date</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {DUE_DATE_OPTIONS.map((d) => (
              <button
                type="button"
                key={d}
                onClick={() => setDueDays(d)}
                className={dueDays === d ? 'btn' : 'btn btn-secondary'}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              >
                {d} days
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="note">Note (optional)</label>
          <input id="note" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="summary-row total">
          <span>Total</span>
          <span>₹{total.toFixed(2)}</span>
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Creating bill...' : 'Create Bill'}
        </button>
      </form>
    </section>
  );
}
