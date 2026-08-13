import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';
import { api } from '../api/client';

export default function CustomerProducts() {
  const { token } = useCustomerAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState('');

  useEffect(() => {
    api
      .get('/products', token)
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  function updateQuantity(productId, value) {
    const qty = Math.max(0, Number(value) || 0);
    setQuantities((prev) => ({ ...prev, [productId]: qty }));
  }

  const cartItems = products
    .map((p) => ({ product: p, quantity: quantities[p.id] || 0 }))
    .filter((line) => line.quantity > 0);

  const total = cartItems.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0);

  async function handlePlaceOrder() {
    setOrderError('');
    setOrderSuccess('');
    if (cartItems.length === 0) {
      setOrderError('Select at least one product and quantity');
      return;
    }

    setPlacing(true);
    try {
      await api.post(
        '/transactions/order',
        { items: cartItems.map((line) => ({ productId: line.product.id, quantity: line.quantity })) },
        token
      );
      setOrderSuccess('Order placed! It has been added to your account as a credit purchase.');
      setQuantities({});
      const refreshed = await api.get('/products', token);
      setProducts(refreshed);
      setTimeout(() => navigate('/home'), 1500);
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="error-banner">{error}</p>;

  return (
    <section>
      <h1>Shop Products</h1>
      <p style={{ color: 'var(--color-muted)' }}>
        Choose quantities and place an order — it's added to your account as a credit purchase, just like an
        in-store bill.
      </p>

      {products.length === 0 ? (
        <p>No products listed yet.</p>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <article className="product-card" key={p.id}>
              <img src={p.imageUrl} alt={p.name} loading="lazy" />
              <h3>{p.name}</h3>
              <p className="price">
                ₹{Number(p.price).toFixed(2)} / {p.unit}
              </p>
              <p className="stock">{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</p>
              <div className="form-field">
                <label htmlFor={`qty-${p.id}`}>Quantity</label>
                <input
                  id={`qty-${p.id}`}
                  type="number"
                  min="0"
                  max={p.stock}
                  step="1"
                  value={quantities[p.id] || ''}
                  onChange={(e) => updateQuantity(p.id, e.target.value)}
                  disabled={p.stock <= 0}
                  placeholder="0"
                />
              </div>
            </article>
          ))}
        </div>
      )}

      {cartItems.length > 0 && (
        <div className="form-card" style={{ maxWidth: 480 }}>
          <h2>Your order</h2>
          {orderError && <p className="error-banner">{orderError}</p>}
          {orderSuccess && <p className="success-banner">{orderSuccess}</p>}
          {cartItems.map((line) => (
            <div className="summary-row" key={line.product.id}>
              <span>
                {line.product.name} x{line.quantity}
              </span>
              <span>₹{(Number(line.product.price) * line.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-row total">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <button className="btn" type="button" onClick={handlePlaceOrder} disabled={placing}>
            {placing ? 'Placing order...' : 'Place order'}
          </button>
        </div>
      )}
    </section>
  );
}
