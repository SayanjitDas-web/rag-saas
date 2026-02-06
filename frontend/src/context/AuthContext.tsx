import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User } from '../api/auth';
import * as authApi from '../api/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const TOKEN_KEY = 'rag_access_token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem(TOKEN_KEY),
    loading: true,
    error: null,
  });

  const refreshAuth = useCallback(async () => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (!stored) {
      setState((s) => ({ ...s, loading: false, user: null, token: null }));
      return;
    }
    try {
      const res = await authApi.refresh();
      if (res.success && res.accessToken) {
        localStorage.setItem(TOKEN_KEY, res.accessToken);
        const meRes = await authApi.getMe(res.accessToken);
        if (meRes.success && meRes.user) {
          setState({
            user: meRes.user,
            token: res.accessToken,
            loading: false,
            error: null,
          });
          return;
        }
      }
    } catch {
      localStorage.removeItem(TOKEN_KEY);
    }
    setState((s) => ({ ...s, loading: false, user: null, token: null }));
  }, []);

  useEffect(() => {
    const init = async () => {
      if (!state.token) {
        setState((s) => ({ ...s, loading: false }));
        return;
      }
      try {
        const meRes = await authApi.getMe(state.token);
        if (meRes.success && meRes.user) {
          setState((s) => ({
            ...s,
            user: meRes.user,
            loading: false,
            error: null,
          }));
          return;
        }
      } catch {
        try {
          await refreshAuth();
        } catch {
          localStorage.removeItem(TOKEN_KEY);
          setState((s) => ({ ...s, user: null, token: null, loading: false }));
        }
        return;
      }
      setState((s) => ({ ...s, loading: false }));
    };
    init();
  }, [state.token, refreshAuth]);

  const login = async (email: string, password: string) => {
    setState((s) => ({ ...s, error: null }));
    const res = await authApi.login(email, password);
    if (res.success && res.accessToken) {
      localStorage.setItem(TOKEN_KEY, res.accessToken);
      const meRes = await authApi.getMe(res.accessToken);
      setState({
        user: meRes.user,
        token: res.accessToken,
        loading: false,
        error: null,
      });
    } else {
      throw new Error(res.message || 'Login failed');
    }
  };

  const register = async (username: string, email: string, password: string) => {
    setState((s) => ({ ...s, error: null }));
    await authApi.register(username, email, password);
  };

  const logout = async () => {
    try {
      await authApi.logout(state.token);
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setState({ user: null, token: null, loading: false, error: null });
    }
  };

  const clearError = () => setState((s) => ({ ...s, error: null }));

  const value: AuthContextValue = {
    ...state,
    login,
    register,
    logout,
    refreshAuth,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
