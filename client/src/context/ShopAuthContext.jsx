import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const ShopAuthContext = createContext(null);

export function ShopAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('shopToken'));
  const [shop, setShop] = useState(() => {
    const stored = localStorage.getItem('shop');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) localStorage.setItem('shopToken', token);
    else localStorage.removeItem('shopToken');
  }, [token]);

  useEffect(() => {
    if (shop) localStorage.setItem('shop', JSON.stringify(shop));
    else localStorage.removeItem('shop');
  }, [shop]);

  async function registerShop(payload) {
    return api.post('/shop-auth/register', payload);
  }

  async function sendOtp(phone) {
    return api.post('/shop-auth/send-otp', { phone });
  }

  async function verifyOtp(phone, otp) {
    const data = await api.post('/shop-auth/verify-otp', { phone, otp });
    setToken(data.token);
    setShop(data.shop);
    return data.shop;
  }

  function logout() {
    setToken(null);
    setShop(null);
  }

  const value = {
    token,
    shop,
    isAuthenticated: !!token,
    registerShop,
    sendOtp,
    verifyOtp,
    logout,
  };

  return <ShopAuthContext.Provider value={value}>{children}</ShopAuthContext.Provider>;
}

export function useShopAuth() {
  const ctx = useContext(ShopAuthContext);
  if (!ctx) throw new Error('useShopAuth must be used within ShopAuthProvider');
  return ctx;
}
