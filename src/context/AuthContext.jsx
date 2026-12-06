import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';
import { mockStore } from '../mocks/mockStore';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('skillify_user');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      const storeUser = mockStore.getState().users.find((u) => u.id === parsed.id);
      if (storeUser && storeUser.status === 'Inactive') {
        localStorage.removeItem('skillify_token');
        localStorage.removeItem('skillify_user');
        return null;
      }
      return storeUser || parsed;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  // Keep signed-in user synced with store updates (e.g. deactivation or demo reset)
  useEffect(() => {
    const unsub = mockStore.subscribe((nextState) => {
      setUser((current) => {
        if (!current) return null;
        const fresh = nextState.users.find((u) => u.id === current.id);
        if (!fresh || fresh.status === 'Inactive') {
          localStorage.removeItem('skillify_token');
          localStorage.removeItem('skillify_user');
          return null;
        }
        localStorage.setItem('skillify_user', JSON.stringify(fresh));
        return fresh;
      });
    });
    return unsub;
  }, []);

  const login = async (identifier, password) => {
    setLoading(true);
    try {
      const res = await authService.login(identifier, password);
      localStorage.setItem('skillify_token', res.token);
      localStorage.setItem('skillify_user', JSON.stringify(res.user));
      setUser(res.user);
      return res.user;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('skillify_token');
    localStorage.removeItem('skillify_user');
    setUser(null);
  };

  const updateProfileState = (updatedData) => {
    setUser((prev) => {
      const newUser = { ...prev, ...updatedData };
      localStorage.setItem('skillify_user', JSON.stringify(newUser));
      return newUser;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfileState, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
