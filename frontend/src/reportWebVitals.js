const reportWebVitals = onPerfEntry => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    // Guard the dynamic import with a catch to avoid unhandled promise rejections
    import('web-vitals')
      .then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        try {
          getCLS(onPerfEntry);
          getFID(onPerfEntry);
          getFCP(onPerfEntry);
          getLCP(onPerfEntry);
          getTTFB(onPerfEntry);
        } catch (err) {
          // If the callbacks throw, ensure we handle that as well
          if (process.env.NODE_ENV === 'development') console.error('web-vitals callback error:', err);
        }
      })
      .catch((err) => {
        // Handle import failure (network/module load). Log only in development.
        if (process.env.NODE_ENV === 'development') console.error('Failed to load web-vitals:', err);
        // Persist minimal error for debugging if needed
        try {
          const arr = JSON.parse(localStorage.getItem('globalErrors') || '[]');
          arr.unshift({ type: 'reportWebVitals.import', message: String(err), stack: err?.stack || '', url: window.location.href, ts: new Date().toISOString() });
          localStorage.setItem('globalErrors', JSON.stringify(arr.slice(0, 50)));
        } catch (e) { /* ignore */ }
      });
  }
};

export default reportWebVitals;
