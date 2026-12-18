import React from 'react';
import { createRoot } from 'react-dom/client';
import CheckoutPage from './CheckoutPage.jsx';
import './styles.css';

createRoot(document.getElementById('checkout-root')).render(
  <React.StrictMode>
    <CheckoutPage />
  </React.StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.error('Não foi possível registrar o modo offline:', error);
    });
  });
}
