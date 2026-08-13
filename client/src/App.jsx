import { Routes, Route, useLocation } from 'react-router-dom';
import CustomerNav from './components/CustomerNav.jsx';
import OwnerNav from './components/OwnerNav.jsx';
import BottomNav from './components/BottomNav.jsx';
import CustomerRoute from './components/CustomerRoute.jsx';
import ShopRoute from './components/ShopRoute.jsx';
import { useCustomerAuth } from './context/CustomerAuthContext.jsx';

import Landing from './pages/Landing.jsx';
import CustomerLogin from './pages/CustomerLogin.jsx';
import CustomerHome from './pages/CustomerHome.jsx';
import CustomerHistory from './pages/CustomerHistory.jsx';
import CustomerProducts from './pages/CustomerProducts.jsx';
import CustomerPay from './pages/CustomerPay.jsx';
import CustomerFeedback from './pages/CustomerFeedback.jsx';
import CustomerRefund from './pages/CustomerRefund.jsx';
import CustomerRequestExtension from './pages/CustomerRequestExtension.jsx';
import NotFound from './pages/NotFound.jsx';

import OwnerLogin from './pages/admin/OwnerLogin.jsx';
import OwnerRegister from './pages/admin/OwnerRegister.jsx';
import OwnerDashboard from './pages/admin/OwnerDashboard.jsx';
import OwnerCustomers from './pages/admin/OwnerCustomers.jsx';
import OwnerCustomerDetail from './pages/admin/OwnerCustomerDetail.jsx';
import OwnerNewBill from './pages/admin/OwnerNewBill.jsx';
import OwnerRecordPayment from './pages/admin/OwnerRecordPayment.jsx';
import OwnerProducts from './pages/admin/OwnerProducts.jsx';
import OwnerRequests from './pages/admin/OwnerRequests.jsx';

export default function App() {
  const location = useLocation();
  const isOwnerArea = location.pathname.startsWith('/admin');
  const { isAuthenticated } = useCustomerAuth();
  const showBottomNav = !isOwnerArea && isAuthenticated;

  return (
    <>
      {isOwnerArea ? <OwnerNav /> : <CustomerNav />}
      <main className="page">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<CustomerLogin />} />

          <Route element={<CustomerRoute />}>
            <Route path="/home" element={<CustomerHome />} />
            <Route path="/history" element={<CustomerHistory />} />
            <Route path="/products" element={<CustomerProducts />} />
            <Route path="/pay" element={<CustomerPay />} />
            <Route path="/feedback" element={<CustomerFeedback />} />
            <Route path="/refund" element={<CustomerRefund />} />
            <Route path="/request-extension" element={<CustomerRequestExtension />} />
          </Route>

          <Route path="/admin/login" element={<OwnerLogin />} />
          <Route path="/admin/register" element={<OwnerRegister />} />

          <Route element={<ShopRoute />}>
            <Route path="/admin" element={<OwnerDashboard />} />
            <Route path="/admin/customers" element={<OwnerCustomers />} />
            <Route path="/admin/customers/:id" element={<OwnerCustomerDetail />} />
            <Route path="/admin/bill/new" element={<OwnerNewBill />} />
            <Route path="/admin/payment/new" element={<OwnerRecordPayment />} />
            <Route path="/admin/products" element={<OwnerProducts />} />
            <Route path="/admin/requests" element={<OwnerRequests />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {showBottomNav && <BottomNav />}
    </>
  );
}
