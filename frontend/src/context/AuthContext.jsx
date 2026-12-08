import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sp_token'));
  const [customer, setCustomer] = useState(() => {
    const raw = localStorage.getItem('sp_customer');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const role = customer?.role ?? null;

  useEffect(() => {
    if (token) localStorage.setItem('sp_token', token);
    else localStorage.removeItem('sp_token');
    if (customer) localStorage.setItem('sp_customer', JSON.stringify(customer));
    else localStorage.removeItem('sp_customer');
  }, [token, customer]);

  const login = async (credentials) => {
    // api.login returns the unwrapped data: { token, customer }
    const data = await api.login(credentials);
    const cust = data.customer ?? data.user ?? null;
    setToken(data.token ?? data.accessToken ?? null);
    setCustomer(cust);
    return data;  // { token, customer: { id, name, email, role } }
  };

  const logout = () => {
    setToken(null);
    setCustomer(null);
  };

  const value = useMemo(
    () => ({ customer, token, role, login, logout, isAuthenticated: Boolean(token) }),
    [customer, token, role]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Separate file keeps non-component exports away from the context component,
// satisfying Vite Fast Refresh requirements.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}
