import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);
const TOKEN_KEY = 'foodhub-token';
const USER_KEY = 'foodhub-user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem(USER_KEY) || 'null'));
  const [authReady, setAuthReady] = useState(false);

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken || '');
    setUser(nextUser || null);

    if (nextToken) localStorage.setItem(TOKEN_KEY, nextToken);
    else localStorage.removeItem(TOKEN_KEY);

    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const login = useCallback(async (payload) => {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    persistSession(data.token, data.user);
    return data.user;
  }, [persistSession]);

  const register = useCallback(async (payload) => {
    const data = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    persistSession(data.token, data.user);
    return data.user;
  }, [persistSession]);

  const logout = useCallback(() => {
    persistSession('', null);
  }, [persistSession]);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!token) {
        setAuthReady(true);
        return;
      }

      try {
        const data = await api('/auth/me');
        if (!cancelled) persistSession(token, data.user);
      } catch {
        if (!cancelled) persistSession('', null);
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, [token, persistSession]);

  const value = useMemo(() => ({
    token,
    user,
    authReady,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout
  }), [token, user, authReady, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
