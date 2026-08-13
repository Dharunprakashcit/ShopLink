import { useEffect, useState } from 'react';
import { useShopAuth } from '../../context/ShopAuthContext.jsx';
import { api } from '../../api/client';

const emptyForm = { name: '', description: '', price: '', category: '', unit: 'piece', imageUrl: '', stock: '', lowStockThreshold: '5' };

export default function OwnerProducts() {
  const { token } = useShopAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    api
      .get('/products', token)
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function startEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || '',
      price: String(product.price),
      category: product.category,
      unit: product.unit,
      imageUrl: product.imageUrl,
      stock: String(product.stock),
      lowStockThreshold: String(product.lowStockThreshold),
    });
    setErrors({});
    setFormError('');
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!form.category.trim()) next.category = 'Category is required';
    if (form.price === '' || Number(form.price) < 0) next.price = 'Enter a valid non-negative price';
    if (form.stock === '' || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock)))
      next.stock = 'Enter a valid non-negative whole number';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    const payload = {
      name: form.name,
      description: form.description,
      category: form.category,
      unit: form.unit,
      imageUrl: form.imageUrl,
      price: Number(form.price),
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold || 5),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload, token);
      } else {
        await api.post('/products', payload, token);
      }
      resetForm();
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.del(`/products/${id}`, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section>
      <h1>Products</h1>

      <form onSubmit={handleSubmit} className="form-card">
        <h2>{editingId ? 'Edit product' : 'Add product'}</h2>
        {formError && <p className="error-banner">{formError}</p>}

        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input id="name" value={form.name} onChange={(e) => update('name', e.target.value)} aria-invalid={!!errors.name} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="description">Description</label>
          <textarea id="description" rows={2} value={form.description} onChange={(e) => update('description', e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="category">Category</label>
          <input id="category" value={form.category} onChange={(e) => update('category', e.target.value)} aria-invalid={!!errors.category} />
          {errors.category && <span className="field-error">{errors.category}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="unit">Unit</label>
          <select id="unit" value={form.unit} onChange={(e) => update('unit', e.target.value)}>
            <option value="piece">piece</option>
            <option value="kg">kg</option>
            <option value="litre">litre</option>
            <option value="pack">pack</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="imageUrl">Image URL</label>
          <input id="imageUrl" value={form.imageUrl} onChange={(e) => update('imageUrl', e.target.value)} />
        </div>

        <div className="form-field">
          <label htmlFor="price">Price</label>
          <input id="price" type="number" step="0.01" min="0" value={form.price} onChange={(e) => update('price', e.target.value)} aria-invalid={!!errors.price} />
          {errors.price && <span className="field-error">{errors.price}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="stock">Stock</label>
          <input id="stock" type="number" min="0" step="1" value={form.stock} onChange={(e) => update('stock', e.target.value)} aria-invalid={!!errors.stock} />
          {errors.stock && <span className="field-error">{errors.stock}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="lowStockThreshold">Low stock threshold</label>
          <input id="lowStockThreshold" type="number" min="0" step="1" value={form.lowStockThreshold} onChange={(e) => update('lowStockThreshold', e.target.value)} />
        </div>

        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : editingId ? 'Update product' : 'Add product'}
        </button>{' '}
        {editingId && (
          <button type="button" className="btn btn-secondary" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <h2>Product catalog</h2>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="error-banner">{error}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>₹{Number(p.price).toFixed(2)} / {p.unit}</td>
                  <td style={{ color: p.stock <= p.lowStockThreshold ? 'var(--color-danger)' : 'inherit' }}>{p.stock}</td>
                  <td>
                    <button type="button" className="link-button" onClick={() => startEdit(p)}>
                      Edit
                    </button>{' '}
                    <button type="button" className="link-button" style={{ color: 'var(--color-danger)' }} onClick={() => handleDelete(p.id)}>
                      Delete
                    </button>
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
