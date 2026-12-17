import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authAPI, storage } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storage.get('token')) { setLoading(false); return; }
    authAPI.getMe().then((r) => setUser(r.data.user)).catch(() => storage.remove('token')).finally(() => setLoading(false));
  }, []);

  const persist = ({ token, user: u }) => { storage.set('token', token); setUser(u); return u; };
  const login = useCallback(async (creds) => persist((await authAPI.login(creds)).data), []);
  const signup = useCallback(async (data) => persist((await authAPI.signup(data)).data), []);
  const logout = useCallback(() => { storage.remove('token'); setUser(null); }, []);
  const refreshUser = useCallback(async () => {
    try { setUser((await authAPI.getMe()).data.user); } catch { /* interceptor handles 401 */ }
  }, []);

  const value = useMemo(() => ({ user, loading, login, signup, logout, refreshUser, setUser }), [user, loading, login, signup, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
