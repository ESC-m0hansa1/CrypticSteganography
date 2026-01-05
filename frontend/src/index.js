import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// --- Early global error / unhandledrejection handlers (install before app mounts) ---
(() => {
  const silenceKeywords = ['timeout', 'recaptcha', 'captcha', 'network', 'failed to fetch', 'abort', 'aborterror', 'timed out'];

  const shouldSilence = (msg) => {
    if (!msg || typeof msg !== 'string') return false;
    const lower = msg.toLowerCase();
    return silenceKeywords.some(k => lower.includes(k));
  };

  const pushRecord = (rec) => {
    try {
      const arr = JSON.parse(localStorage.getItem('globalErrors') || '[]');
      arr.unshift(rec);
      localStorage.setItem('globalErrors', JSON.stringify(arr.slice(0, 50)));
    } catch (e) { /* ignore storage errors */ }
  };

  const build = (type, message = '', stack = '', extra = {}) => ({
    type, message, stack, extra, url: window.location.href, ts: new Date().toISOString()
  });

  window.addEventListener('unhandledrejection', (ev) => {
    try {
      const reason = ev?.reason;
      const message = typeof reason === 'string' ? reason : (reason && (reason.message || String(reason))) || 'Unknown rejection';
      const stack = (reason && reason.stack) || '';

      // If message is benign (timeout/captcha/network) -> silence and DO NOT persist
      if (shouldSilence(message)) {
        try { ev.preventDefault(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); } catch (e) {}
        if (process.env.NODE_ENV === 'development') console.debug('Silenced early unhandled rejection (benign):', message, stack);
        return;
      }

      // Persist and log only non-silenced errors
      const rec = build('unhandledrejection', message, stack, { reason });
      pushRecord(rec);
      console.error('Early unhandled rejection persisted:', rec);
    } catch (e) { /* guard */ }
  }, { capture: true });

  const previous = window.onerror;
  window.onerror = function (message, source, lineno, colno, error) {
    try {
      const msg = (typeof message === 'string' && message) || (error && (error.message || String(error))) || '';
      const stack = (error && error.stack) || `${source}:${lineno}:${colno}`;

      // Silence benign messages and do not persist
      if (shouldSilence(msg)) {
        if (process.env.NODE_ENV === 'development') console.debug('Silenced early window.onerror (benign):', msg);
        return true; // prevent browser overlay
      }

      const rec = build('onerror', msg, stack, { source, lineno, colno, error });
      pushRecord(rec);
    } catch (e) { /* ignore */ }

    if (typeof previous === 'function') {
      try { return previous(message, source, lineno, colno, error); } catch (e) { /* ignore */ }
    }
    return false; // allow default for non-silenced errors
  };
})();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
