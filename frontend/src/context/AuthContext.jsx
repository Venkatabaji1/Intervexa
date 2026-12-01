import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('intervexa_user');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('intervexa_token') || null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  // Verify authentication session on initial app mount
  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      const storedToken = localStorage.getItem('intervexa_token');
      if (!storedToken) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const response = await authService.getMe();
        if (isMounted && response?.data?.user) {
          setUser(response.data.user);
          localStorage.setItem('intervexa_user', JSON.stringify(response.data.user));
        }
      } catch (err) {
        // If token expired or invalid, reset state cleanly
        console.warn('Session verification failed:', err?.response?.data?.message || err.message);
        if (isMounted) {
          localStorage.removeItem('intervexa_token');
          localStorage.removeItem('intervexa_user');
          setUser(null);
          setToken(null);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const response = await authService.login({ email, password });
      const { user: loggedInUser, token: authToken } = response.data;

      localStorage.setItem('intervexa_token', authToken);
      localStorage.setItem('intervexa_user', JSON.stringify(loggedInUser));

      setToken(authToken);
      setUser(loggedInUser);
      toast.success(`Welcome back, ${loggedInUser.name}!`);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(message);
      return { success: false, error: message };
    }
  }, [toast]);

  const register = useCallback(async (name, email, password, confirm_password) => {
    try {
      const response = await authService.register({ name, email, password, confirm_password });
      const { user: newUser, token: authToken } = response.data;

      localStorage.setItem('intervexa_token', authToken);
      localStorage.setItem('intervexa_user', JSON.stringify(newUser));

      setToken(authToken);
      setUser(newUser);
      toast.success(`Account created successfully! Welcome to Intervexa, ${newUser.name}.`);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
      return { success: false, error: message };
    }
  }, [toast]);

  const logout = useCallback(async () => {
    await authService.logout();
    setToken(null);
    setUser(null);
    toast.info('You have been logged out.');
  }, [toast]);

  const updateUser = useCallback((updatedData) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedData };
      localStorage.setItem('intervexa_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
