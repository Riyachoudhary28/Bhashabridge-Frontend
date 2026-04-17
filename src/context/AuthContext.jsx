import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('guest_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Simplistic mock login for "No Database" mode
    const mockUser = { id: 'user_1', name: email.split('@')[0], email };
    setUser(mockUser);
    localStorage.setItem('guest_user', JSON.stringify(mockUser));
    localStorage.setItem('token', 'mock_token_for_ui');
    toast.success('Logged in as Guest');
    return true;
  };

  const register = async (name, email, password) => {
    const mockUser = { id: 'user_1', name, email };
    setUser(mockUser);
    localStorage.setItem('guest_user', JSON.stringify(mockUser));
    localStorage.setItem('token', 'mock_token_for_ui');
    toast.success('Account created locally!');
    return true;
  };

  const logout = () => {
    localStorage.removeItem('guest_user');
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out');
  };

  const updatePreferences = async (prefs) => {
    const updatedUser = { ...user, ...prefs };
    setUser(updatedUser);
    localStorage.setItem('guest_user', JSON.stringify(updatedUser));
    toast.success('Preferences saved locally');
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updatePreferences }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
