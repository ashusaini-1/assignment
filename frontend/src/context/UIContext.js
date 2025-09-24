import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const UIContext = createContext();

export function UIProvider({ children }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const showError = useCallback((msg) => setError(msg), []);
  const hideError = useCallback(() => setError(''), []);

  const value = useMemo(() => ({ loading, setLoading, error, showError, hideError }), [loading, error, showError, hideError]);

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  return useContext(UIContext);
}
