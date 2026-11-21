
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { clearAllDatabaseData } from './data/sampleExams';

// Ensure all previous database/history records are cleared on launch per user instructions
if (!sessionStorage.getItem('db_wiped_session')) {
  clearAllDatabaseData();
  sessionStorage.setItem('db_wiped_session', 'true');
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

