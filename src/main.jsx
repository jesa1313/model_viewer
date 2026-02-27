// Legacy entry point used by the previous Vite setup. Not referenced by Next.js.
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/tailwind.css';

createRoot(document.getElementById('root')).render(<App />);
