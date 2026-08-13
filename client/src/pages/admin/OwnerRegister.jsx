import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';

export default function OwnerRegister() {
  const { registerShop } = useShopAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', ownerName: '', phone: '', address: '', upiId: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Shop name is required';
    if (!form.ownerName.trim()) next.ownerName = 'Owner name is required';
    if (!/^\d{10}$/.test(form.phone)) next.phone = 'Enter a valid 10-digit phone number';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await registerShop(form);
      navigate('/admin/login');
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Register your shop</h1>
      <form onSubmit={handleSubmit} className="form-card" noValidate>
        {submitError && <p className="error-banner">{submitError}</p>}

        <div className="form-field">
          <label htmlFor="name">Shop name</label>
          <input id="name" value={form.name} onChange={(e) => update('name', e.target.value)} aria-invalid={!!errors.name} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="ownerName">Owner name</label>
          <input id="ownerName" value={form.ownerName} onChange={(e) => update('ownerName', e.target.value)} aria-invalid={!!errors.ownerName} />
          {errors.ownerName && <span className="field-error">{errors.ownerName}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="phone">Phone number</label>
          <input id="phone" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} aria-invalid={!!errors.phone} />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="address">Address</label>
          <input id="address" value={form.address} onChange={(e) => update('address', e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="upiId">UPI ID</label>
          <input id="upiId" value={form.upiId} onChange={(e) => update('upiId', e.target.value)} placeholder="yourshop@upi" />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Registering...' : 'Register shop'}
        </button>
      </form>
      <p style={{ textAlign: 'center' }}>
        Already registered? <Link to="/admin/login">Login</Link>
      </p>
    </section>
  );
}
