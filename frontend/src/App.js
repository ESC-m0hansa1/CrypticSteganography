// frontend/src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { Sun, Moon, Lock, LogOut } from 'lucide-react';

import Home from './pages/Home';
import TextStego from './pages/TextStego';
import ImageStego from './pages/ImageStego';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword'; 
import Inbox from './pages/Inbox'; // 

// ---------------- NavBar Component ----------------
const NavBar = ({ isDarkMode, setIsDarkMode, handleLogout }) => {
  const location = useLocation();

  const themeStyles = isDarkMode
    ? {
        navBg: 'bg-slate-900/90 backdrop-blur-xl border-b border-cyan-700/50 shadow-2xl',
        textColor: 'text-gray-200',
        logoColor: 'text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300',
        logoGlow: 'drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]',
        linkHoverBg: 'hover:bg-slate-800/60',
        linkActive: 'relative text-cyan-300 before:absolute before:-bottom-1 before:left-1/2 before:-translate-x-1/2 before:w-full before:h-0.5 before:bg-gradient-to-r before:from-cyan-400 before:to-teal-500 before:rounded-full before:scale-x-100 transition-all duration-300',
        toggleActive: 'text-yellow-400 bg-slate-700/50 border-cyan-600 shadow-md shadow-yellow-500/30',
        logoutHover: 'hover:bg-red-600/80 hover:text-white',
      }
    : {
        navBg: 'bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-lg',
        textColor: 'text-gray-700',
        logoColor: 'text-indigo-600 group-hover:text-purple-700 transition-colors duration-300',
        logoGlow: 'drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]',
        linkHoverBg: 'hover:bg-gray-100',
        linkActive: 'relative text-indigo-600 before:absolute before:-bottom-1 before:left-1/2 before:-translate-x-1/2 before:w-full before:h-0.5 before:bg-gradient-to-r before:from-indigo-500 before:to-purple-600 before:rounded-full before:scale-x-100 transition-all duration-300',
        toggleActive: 'text-orange-500 bg-gray-100 border-orange-300 shadow-md shadow-orange-500/30',
        logoutHover: 'hover:bg-red-500/80 hover:text-white',
      };

  const navItems = [
    { name: 'Dashboard', path: '/' },
    { name: 'Secret Text', path: '/text' },
    { name: 'Hide in Image', path: '/image' },
    { name: 'Inbox', path: '/inbox' },
    { name: 'About Us', path: '/about' },
    { name: 'Support', path: '/contact' },
  ];

  return (
    <nav className={`sticky top-0 z-50 transition-colors duration-500 ${themeStyles.navBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="group flex items-center transform hover:scale-105 transition-transform duration-300">
            <Lock className={`w-7 h-7 ${themeStyles.logoColor} ${themeStyles.logoGlow}`} />
            <span className={`ml-2 text-2xl font-extrabold tracking-wider ${themeStyles.logoColor} ${themeStyles.logoGlow}`}>
              DeepHide
            </span>
          </Link>

          <div className="flex items-center space-x-2 sm:space-x-4">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`hidden sm:inline-block px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-300 group
                  ${themeStyles.textColor}
                  ${themeStyles.linkHoverBg}
                  ${location.pathname === item.path ? themeStyles.linkActive : ''}`}
              >
                {item.name}
              </Link>
            ))}

            {/* Dark mode toggle */}
            <button
              onClick={() => setIsDarkMode((prev) => !prev)}
              className={`p-2 rounded-full transition-all duration-300 border
                ${themeStyles.toggleActive} ${!isDarkMode ? 'text-gray-500 border-gray-300 hover:text-gray-900' : ''}`}
            >
              {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300
                ${themeStyles.textColor} ${themeStyles.logoutHover}
                ${isDarkMode ? 'bg-slate-800/50 hover:border-red-600' : 'bg-gray-100 hover:border-red-500'}`}
            >
              <LogOut className="w-5 h-5 mr-1" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

// --- ErrorBoundary: catches render/runtime errors inside React tree ---
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log full details for debugging
    console.error('ErrorBoundary captured an error:', error);
    if (errorInfo) console.error('Component stack:', errorInfo.componentStack);
    // Optionally persist recent error to localStorage for later inspection
    try {
      const payload = { message: String(error), stack: error.stack || null, info: errorInfo?.componentStack || null, time: new Date().toISOString() };
      localStorage.setItem('lastReactError', JSON.stringify(payload));
    } catch (e) { /* ignore storage errors */ }
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      // Minimal, safe fallback UI
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-white dark:bg-gray-900/80 border rounded-lg p-6 text-center shadow-lg">
            <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
            <p className="text-sm mb-4 break-words">{this.state.error?.toString?.() || 'Unexpected error'}</p>
            <details className="text-left text-xs mb-4">
              <summary className="cursor-pointer text-amber-600">Show component stack</summary>
              <pre className="whitespace-pre-wrap mt-2 text-xs">{this.state.errorInfo?.componentStack || 'No stack available'}</pre>
            </details>
            <div className="flex gap-3 justify-center">
              <button onClick={() => window.location.reload()} className="px-4 py-2 rounded bg-amber-400 hover:bg-amber-300">Reload</button>
              <button onClick={() => { this.setState({ hasError: false, error: null, errorInfo: null }); }} className="px-4 py-2 rounded border">Dismiss</button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ---------------- Main App Component ----------------
function App() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const location = useLocation();

  //  Load authentication state
  useEffect(() => {
    const auth = localStorage.getItem("isAuthenticated");
    if (auth === "true") setIsAuthenticated(true);
  }, []);

  //  Load theme preference from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      setIsDarkMode(savedTheme === "dark");
    }
  }, []);

  //  Apply theme + persist
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  //  Global unhandled promise rejection catcher + window error handler (enhanced logging & persistence)
  useEffect(() => {
    const silenceKeywords = [
      'timeout', 'timed out', 'socket', 'websocket', 'wds',
        'webpack', 'recaptcha', 'captcha', 'network', 'failed to fetch',
        'abort', 'aborterror', 'chunk load', 'loading chunk'
    ];

    const shouldSilenceMessage = (msg) => {
      if (!msg || typeof msg !== 'string') return false;
      const lower = msg.toLowerCase();
      return silenceKeywords.some(k => lower.includes(k));
    };

    // Legacy/global handler: some libs call window.handleError(...) or similar.
    // Provide a safe implementation that silences benign timeout/network messages
    // and logs other errors. This prevents uncaught "Timeout" strings from
    // triggering the dev overlay while preserving normal error behavior.
    window.handleError = function (err) {
      try {
        const message = typeof err === 'string' ? err : (err && (err.message || String(err))) || '';
        if (shouldSilenceMessage(message)) {
          if (process.env.NODE_ENV === 'development') console.debug('Silenced handleError message:', message);
          return true;
        }
        console.error('handleError received:', err);
      } catch (e) {
        // ignore
      }
      return false;
    };

    const pushGlobalError = (record) => {
      try {
        const arr = JSON.parse(localStorage.getItem('globalErrors') || '[]');
        arr.unshift(record);
        // keep last 50
        localStorage.setItem('globalErrors', JSON.stringify(arr.slice(0, 50)));
      } catch (e) { /* ignore storage errors */ }
    };

    const buildRecord = ({ type = 'error', message = '', stack = '', extra = {} } = {}) => ({
      type, message, stack, extra, url: window.location.href, ts: new Date().toISOString()
    });

    const handleUnhandledRejection = (event) => {
      const reason = event?.reason;
      const message = typeof reason === 'string' ? reason : (reason && (reason.message || String(reason))) || 'Unknown rejection';
      const stack = (reason && reason.stack) || '';
      const record = buildRecord({ type: 'unhandledrejection', message, stack, extra: { reason } });

      // still store even if silenced, so we can review later
      pushGlobalError(record);

      if (shouldSilenceMessage(message)) {
        try { event.preventDefault(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); } catch (e) {}
        if (process.env.NODE_ENV === 'development') console.debug('Silenced unhandled rejection (benign):', message, stack);
        return;
      }

      try { event.preventDefault(); } catch (e) {}
      console.error('Unhandled promise rejection (saved to localStorage):', record);
    };

    const handleWindowErrorEvent = (event) => {
      const message = (typeof event.message === 'string' && event.message) ||
                      (event.error && (event.error.message || String(event.error))) || String(event);
      const stack = (event.error && event.error.stack) || '';
      const record = buildRecord({ type: 'window.error', message, stack, extra: { event } });

      pushGlobalError(record);

      if (shouldSilenceMessage(message)) {
        try { event.preventDefault(); if (event.stopImmediatePropagation) event.stopImmediatePropagation(); } catch (e) {}
        if (process.env.NODE_ENV === 'development') console.debug('Silenced window error (benign):', message, stack);
        return;
      }

      // allow React overlay for real errors in development but still log & persist
      console.error('Window error (saved to localStorage):', record);
    };

    // preserve previous onerror and wrap it to persist stack/message
    const previousOnError = window.onerror;
    window.onerror = function (message, source, lineno, colno, error) {
      const msg = (typeof message === 'string' && message) || (error && (error.message || String(error))) || '';
      const stack = (error && error.stack) || `${source}:${lineno}:${colno}`;
      const record = buildRecord({ type: 'onerror', message: msg, stack, extra: { source, lineno, colno, error } });
      pushGlobalError(record);

      if (shouldSilenceMessage(msg)) {
        if (process.env.NODE_ENV === 'development') console.debug('Silenced window.onerror (benign):', msg, { source, lineno, colno, error });
        return true; // prevent default browser/react overlay
      }

      if (typeof previousOnError === 'function') {
        try { return previousOnError(message, source, lineno, colno, error); } catch (e) { /* ignore */ }
      }
      // return false to allow default behavior (React overlay) for non-silenced errors
      return false;
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection, { capture: true });
    window.addEventListener('error', handleWindowErrorEvent, { capture: true });

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection, { capture: true });
      window.removeEventListener('error', handleWindowErrorEvent, { capture: true });
      window.onerror = previousOnError;
      try { delete window.handleError; } catch (e) { /* ignore */ }
    };
  }, []);

  // add missing logout handler
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("isAuthenticated");
  };

  // Don't show NavBar on auth pages
  const hideNavPaths = ["/login", "/register", "/forgot-password", "/reset-password"];
  const showNav = isAuthenticated && !hideNavPaths.some(path => location.pathname.includes(path));

  return (
    <div className={`min-h-screen transition-all duration-500 ${isDarkMode ? 'bg-gray-950' : 'bg-gray-50'} text-gray-900 dark:text-gray-100`}>
      {showNav && <NavBar isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} handleLogout={handleLogout} />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ErrorBoundary>
          <Routes>
           <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login setIsAuthenticated={setIsAuthenticated} />} />
           <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <Register />} />
           <Route path="/forgot-password" element={isAuthenticated ? <Navigate to="/" replace /> : <ForgotPassword />} />
           <Route path="/reset-password/:token" element={<ResetPassword />} />
 
           <Route path="/" element={isAuthenticated ? <Home isDarkMode={isDarkMode} /> : <Navigate to="/login" replace />} />
           <Route path="/text" element={isAuthenticated ? <TextStego isDarkMode={isDarkMode} /> : <Navigate to="/login" replace />} />
           <Route path="/image" element={isAuthenticated ? <ImageStego isDarkMode={isDarkMode} /> : <Navigate to="/login" replace />} />
           <Route path="/inbox" element={isAuthenticated ? <Inbox isDarkMode={isDarkMode} /> : <Navigate to="/login" replace />} /> {/* ✅ ADDED */}
           <Route path="/about" element={isAuthenticated ? <About isDarkMode={isDarkMode} /> : <Navigate to="/login" replace />} />
           <Route path="/contact" element={isAuthenticated ? <Contact isDarkMode={isDarkMode} /> : <Navigate to="/login" replace />} />
 
           <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} replace />} />
          </Routes>
        </ErrorBoundary>
       </div>
     </div>
   );
 }
 
 // wrap App with Router so useLocation works inside App
 export default function AppWrapper() {
   return (
     <Router>
       <App />
     </Router>
   );
 }
