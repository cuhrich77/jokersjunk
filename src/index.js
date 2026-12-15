import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/global.css';
import { captureLeadSource } from './lib/leadSource';

// Tag bookings that came from a QR code / ad link (?utm_source=...)
captureLeadSource();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
