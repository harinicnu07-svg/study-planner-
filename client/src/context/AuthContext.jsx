import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  authApi,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getStoredToken());
  const [isInitializing, setIsInitializing] = useState(Boolean(getStoredToken()));
  const [authNotice, setAuthNotice] = useState('');

  const clearAuth = useCallback((noticeMessage = '') => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setAuthNotice(noticeMessage);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((code, serverMessage) => {
      const msg =
        code === 'TOKEN_EXPIRED'
          ? 'Your session has expired. Please sign in again.'
          : serverMessage || 'Please sign in again to continue.';
      clearAuth(msg);
    });
    return () => setUnauthorizedHandler(null);
  }, [clearAuth]);

  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) {
      setIsInitializing(false);
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    async function loadUser() {
      try {
        const data = await authApi.me(controller.signal);
        if (active) {
          setUser(data.user);
          setToken(existingToken);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        // If server is temporarily unreachable, keep token cleared only on 401.
        if (active && err.status === 401) {
          clearAuth('Your session has expired. Please sign in again.');
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
      controller.abort();
    };
  }, [clearAuth]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthNotice('');
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, password, confirmPassword }) => {
    const data = await authApi.register({ name, email, password, confirmPassword });
    setStoredToken(data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthNotice('');
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearAuth('');
  }, [clearAuth]);

  const refreshProfile = useCallback(async () => {
    const data = await authApi.me();
    setUser(data.user);
    return data.user;
  }, []);

  const dismissNotice = useCallback(() => {
    setAuthNotice('');
  }, []);

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isInitializing,
    authNotice,
    login,
    register,
    logout,
    refreshProfile,
    dismissNotice,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
