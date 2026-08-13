import { Link, useNavigate } from 'react-router-dom';
import { useShopAuth } from '../context/ShopAuthContext.jsx';

export default function OwnerNav() {
  const { shop, isAuthenticated, logout } = useShopAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Owner navigation">
        <Link to="/admin" className="brand">
          ShopLink Owner
        </Link>
        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <Link to="/admin">Dashboard</Link>
              <Link to="/admin/customers">Customers</Link>
              <Link to="/admin/products">Products</Link>
              <Link to="/admin/requests">Requests</Link>
              <span className="nav-user">{shop?.name}</span>
              <button type="button" className="link-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/admin/login">Owner Login</Link>
          )}
        </div>
      </nav>
    </header>
  );
}
