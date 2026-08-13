import { Link, useNavigate } from 'react-router-dom';
import { useCustomerAuth } from '../context/CustomerAuthContext.jsx';

export default function CustomerNav() {
  const { customer, isAuthenticated, logout } = useCustomerAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <nav className="navbar-inner" aria-label="Customer navigation">
        <Link to="/" className="brand">
          ShopLink
        </Link>
        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <Link to="/home">Home</Link>
              <Link to="/history">History</Link>
              <Link to="/products">Products</Link>
              <Link to="/feedback">Feedback</Link>
              <span className="nav-user">Hi, {customer?.name}</span>
              <button type="button" className="link-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Customer Login</Link>
              <Link to="/admin/login">Shop Owner Login</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
