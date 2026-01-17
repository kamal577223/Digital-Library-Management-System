import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// --- MAKE SURE THIS LINE IS HERE ---
import './index.css'; 
// ---------------------------------

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);