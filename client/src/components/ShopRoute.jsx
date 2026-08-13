import { Navigate, Outlet } from 'react-router-dom';
import { useShopAuth } from '../context/ShopAuthContext.jsx';

export default function ShopRoute() {
  const { isAuthenticated } = useShopAuth();
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}
