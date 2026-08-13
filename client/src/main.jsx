import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ShopAuthProvider } from './context/ShopAuthContext.jsx';
import { CustomerAuthProvider } from './context/CustomerAuthContext.jsx';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ShopAuthProvider>
        <CustomerAuthProvider>
          <App />
        </CustomerAuthProvider>
      </ShopAuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
