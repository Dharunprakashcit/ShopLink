import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <section style={{ textAlign: 'center', maxWidth: 480, margin: '3rem auto' }}>
      <h1>ShopLink</h1>
      <p style={{ color: 'var(--color-muted)' }}>
        A digital credit ledger connecting shop owners and their regular customers — track dues,
        bills, and payments in one place.
      </p>
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
        <Link to="/login" className="btn">
          I'm a Customer
        </Link>
        <Link to="/admin/login" className="btn btn-secondary">
          I'm a Shop Owner
        </Link>
      </div>
    </section>
  );
}
