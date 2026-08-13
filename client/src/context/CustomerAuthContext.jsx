import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('customerToken'));
  const [customer, setCustomer] = useState(() => {
    const stored = localStorage.getItem('customer');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('customerToken', token);
    else localStorage.removeItem('customerToken');
  }, [token]);

  useEffect(() => {
    if (customer) localStorage.setItem('customer', JSON.stringify(customer));
    else localStorage.removeItem('customer');
  }, [customer]);

  async function sendOtp(phone) {
    return api.post('/customer-auth/send-otp', { phone });
  }

  async function verifyOtp(phone, otp) {
    const data = await api.post('/customer-auth/verify-otp', { phone, otp });
    setToken(data.token);
    setCustomer(data.customer);
    return data.customer;
  }

  async function refresh() {
    if (!token) return;
    const data = await api.get('/customer-auth/me', token);
    setCustomer(data.customer);
    return data;
  }

  function logout() {
    setToken(null);
    setCustomer(null);
  }

  const value = {
    token,
    customer,
    isAuthenticated: !!token,
    sendOtp,
    verifyOtp,
    refresh,
    logout,
  };

  return <CustomerAuthContext.Provider value={value}>{children}</CustomerAuthContext.Provider>;
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error('useCustomerAuth must be used within CustomerAuthProvider');
  return ctx;
}
