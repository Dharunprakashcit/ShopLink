import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';

export default function OwnerLogin() {
  const { sendOtp, verifyOtp } = useShopAuth();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [step, setStep] = useState('phone');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSendOtp(e) {
    e.preventDefault();
    setError('');
    if (!/^\d{10}$/.test(phone)) {
      setError('Enter a valid 10-digit phone number');
      return;
    }
    setSubmitting(true);
    try {
      const res = await sendOtp(phone);
      setDevOtp(res.devOtp || '');
      setStep('otp');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerify(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await verifyOtp(phone, otp);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Shop Owner Login</h1>
      {step === 'phone' ? (
        <form onSubmit={handleSendOtp} className="form-card" noValidate>
          {error && <p className="error-banner">{error}</p>}
          <div className="form-field">
            <label htmlFor="phone">Phone number</label>
            <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile number" />
          </div>
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Sending OTP...' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="form-card" noValidate>
          {error && <p className="error-banner">{error}</p>}
          {devOtp && (
            <p className="success-banner">
              No SMS gateway is configured for this demo — your OTP is <strong>{devOtp}</strong>
            </p>
          )}
          <div className="form-field">
            <label htmlFor="otp">Enter OTP</label>
            <input id="otp" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} />
          </div>
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Verifying...' : 'Verify and Login'}
          </button>
        </form>
      )}
      <p style={{ textAlign: 'center' }}>
        New shop? <Link to="/admin/register">Register your shop</Link>
      </p>
    </section>
  );
}
