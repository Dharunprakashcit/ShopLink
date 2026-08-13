import { Link, useLocation } from 'react-router-dom';

const ITEMS = [
  { to: '/home', label: 'Home', icon: '🏠' },
  { to: '/products', label: 'Products', icon: '🛒' },
  { to: '/history', label: 'History', icon: '📄' },
  { to: '/pay', label: 'Payment', icon: '💳' },
  { to: '/feedback', label: 'Feedback', icon: '💬' },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="bottom-nav" aria-label="Customer bottom navigation">
      {ITEMS.map((item) => (
        <Link key={item.to} to={item.to} className={location.pathname === item.to ? 'active' : ''}>
          <span className="icon" aria-hidden="true">
            {item.icon}
          </span>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
