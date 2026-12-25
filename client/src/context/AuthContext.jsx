import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('pgt_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('pgt_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('pgt_token')));

  const saveSession = useCallback((userData, jwtToken) => {
    if (jwtToken) {
      localStorage.setItem('pgt_token', jwtToken);
      setToken(jwtToken);
    }
    localStorage.setItem('pgt_user', JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('pgt_token');
    localStorage.removeItem('pgt_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('pgt_token');
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      saveSession(data);
      return data;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout, saveSession]);

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setLoading(false);
    }
  }, [token, refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data, data.token);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data, data.token);
    return data;
  };

  const toggleBookmark = async (listingId) => {
    const { data } = await api.post(`/auth/bookmarks/${listingId}`);
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, bookmarks: data.bookmarks };
      localStorage.setItem('pgt_user', JSON.stringify(updated));
      return updated;
    });
    return data.bookmarked;
  };

  const isBookmarked = (listingId) => {
    if (!user?.bookmarks) return false;
    return user.bookmarks.some((id) =>
      typeof id === 'string' ? id === listingId : id?._id === listingId
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        toggleBookmark,
        isBookmarked,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
