import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(false);

  useEffect(() => {
    if (token) {
      // Optionally decode token for user info, or fetch user profile
      setUser(JSON.parse(atob(token.split('.')[1])));
    } else {
      setUser(null);
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      setToken(data.token);
      localStorage.setItem('token', data.token);
      setUser(data.user);
      setMustChangePassword(!!data.mustChangePassword);
      return { success: true, mustChangePassword: !!data.mustChangePassword };
    } else {
      return { success: false, error: data.error };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const register = async (name, email, password) => {
    setLoading(true);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      return { success: true, message: data.message };
    } else {
      return { success: false, error: data.error };
    }
  };

  const requestPasswordReset = async (email) => {
    setLoading(true);
    const res = await fetch('/api/auth/request-password-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    setLoading(false);
    return res.ok;
  };

  const resetPassword = async (token, password) => {
    setLoading(true);
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password })
    });
    setLoading(false);
    return res.ok;
  };

  const verifyEmail = async (token) => {
    setLoading(true);
    const res = await fetch(`/api/auth/verify-email?token=${token}`);
    setLoading(false);
    return res.ok;
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    register,
    requestPasswordReset,
    resetPassword,
    verifyEmail,
    isAuthenticated: !!user,
    setUser, // expose setUser
    mustChangePassword,
    setMustChangePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
} 