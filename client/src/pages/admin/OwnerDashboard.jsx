import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';
import { api } from '../../api/client';

export default function OwnerDashboard() {
  const { token } = useShopAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard', token)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [token]);

  return (
    <section>
      <h1>Dashboard</h1>
      <nav className="admin-tabs" aria-label="Quick actions">
        <Link to="/admin/bill/new">+ New Bill</Link>
        <Link to="/admin/payment/new">+ Record Payment</Link>
        <Link to="/admin/customers">+ Add Customer</Link>
      </nav>

      {error && <p className="error-banner">{error}</p>}

      {data && (
        <>
          <div className="product-grid">
            <div className="form-card" style={{ margin: 0 }}>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>Total Pending</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{data.totalPending.toFixed(2)}</p>
            </div>
            <div className="form-card" style={{ margin: 0 }}>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>Today's Sales</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{data.todaysSales.toFixed(2)}</p>
            </div>
            <div className="form-card" style={{ margin: 0 }}>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>Customers</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{data.customerCount}</p>
            </div>
            <div className="form-card" style={{ margin: 0 }}>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>Overdue</p>
              <p style={{ fontSize: '1.5rem', fontWeight: 700, color: data.overdueCount > 0 ? 'var(--color-danger)' : 'inherit' }}>
                {data.overdueCount}
              </p>
            </div>
          </div>

          <h2>Upcoming Dues</h2>
          {data.upcomingDues.length === 0 ? (
            <p>No upcoming dues.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Balance</th>
                    <th>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.upcomingDues.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <Link to={`/admin/customers/${c.id}`}>{c.name}</Link>
                      </td>
                      <td>₹{Number(c.balance).toFixed(2)}</td>
                      <td>{new Date(c.dueDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <h2>Low Stock Alerts</h2>
          {data.lowStockProducts.length === 0 ? (
            <p>All products are well stocked.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Stock</th>
                    <th>Threshold</th>
                  </tr>
                </thead>
                <tbody>
                  {data.lowStockProducts.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td style={{ color: 'var(--color-danger)' }}>{p.stock}</td>
                      <td>{p.lowStockThreshold}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
