// src/main.jsx
//
// App entry point — no Redux, no store, no Provider wrapping.
// AuthContext handles session rehydration (GET /auth/me) internally
// on its first mount — before any route renders.

import React from 'react';
import ReactDOM from 'react-dom/client';

import { AuthProvider }      from './context/AuthContext';
import { DashboardProvider } from './context/DashboardContext';
import AppRouter             from './routes/AppRouter';

import './index.css';   // global resets + src/styles/theme.css

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <DashboardProvider>
        <AppRouter />
      </DashboardProvider>
    </AuthProvider>
  </React.StrictMode>
);
