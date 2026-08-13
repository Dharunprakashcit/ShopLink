import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';
import { api } from '../../api/client';

const emptyForm = { name: '', phone: '', type: 'regular', creditLimit: '', address: '' };

export default function OwnerCustomers() {
  const { token } = useShopAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    api
      .get('/customers', token)
      .then(setCustomers)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!/^\d{10}$/.test(form.phone)) next.phone = 'Enter a valid 10-digit phone number';
    if (form.creditLimit !== '' && Number(form.creditLimit) < 0) next.creditLimit = 'Credit limit must be non-negative';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.post('/customers', form, token);
      setForm(emptyForm);
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const statusColor = { paid: 'var(--color-success)', due: '#d97706', overdue: 'var(--color-danger)' };

  return (
    <section>
      <h1>Customers</h1>

      <form onSubmit={handleSubmit} className="form-card">
        <h2>Add customer</h2>
        {formError && <p className="error-banner">{formError}</p>}

        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input id="name" value={form.name} onChange={(e) => update('name', e.target.value)} aria-invalid={!!errors.name} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} aria-invalid={!!errors.phone} />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="type">Type</label>
          <select id="type" value={form.type} onChange={(e) => update('type', e.target.value)}>
            <option value="regular">Regular</option>
            <option value="onetime">One-time</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="creditLimit">Credit limit (₹, optional)</label>
          <input id="creditLimit" type="number" min="0" value={form.creditLimit} onChange={(e) => update('creditLimit', e.target.value)} aria-invalid={!!errors.creditLimit} />
          {errors.creditLimit && <span className="field-error">{errors.creditLimit}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="address">Address</label>
          <input id="address" value={form.address} onChange={(e) => update('address', e.target.value)} />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add customer'}
        </button>
      </form>

      <h2>All customers</h2>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="error-banner">{error}</p>
      ) : customers.length === 0 ? (
        <p>No customers yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Balance</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.phone}</td>
                  <td>₹{Number(c.balance).toFixed(2)}</td>
                  <td style={{ color: statusColor[c.status], textTransform: 'capitalize', fontWeight: 600 }}>{c.status}</td>
                  <td>
                    <Link to={`/admin/customers/${c.id}`}>View</Link>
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
