import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('salon_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [{ user: me }, { settings: salonSettings }] = await Promise.all([
        api.auth.me(),
        api.settings.get(),
      ]);
      setUser(me);
      setSettings(salonSettings);
    } catch {
      localStorage.removeItem('salon_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (identifier, password) => {
    const data = await api.auth.login({ identifier, password });
    localStorage.setItem('salon_token', data.token);
    setUser(data.user);
    const { settings: salonSettings } = await api.settings.get();
    setSettings(salonSettings);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('salon_token');
    setUser(null);
  };

  const refreshSettings = async () => {
    const { settings: salonSettings } = await api.settings.get();
    setSettings(salonSettings);
  };

  return (
    <AuthContext.Provider value={{ user, settings, loading, login, logout, refreshSettings }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
