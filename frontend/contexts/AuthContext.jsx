import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, setUnauthorizedHandler } from '@/services/api';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [user, setUser] = useState(null);

  // On startup: look for a token saved from a previous session.
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // If the server ever rejects our token, go back to the login screen
  // instead of leaving the user on a screen that only shows errors.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setIsAuthenticated(false);
    });
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      const savedUser = await AsyncStorage.getItem('user');

      if (token && savedUser) {
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Failed to read saved login:', error);
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Both login and register end the same way: save the token and the user,
  // then mark the app as logged in.
  const saveSession = async (token, userData) => {
    await AsyncStorage.setItem('jwt_token', token);
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setIsAuthenticated(true);
  };

  const login = async (email, password) => {
    try {
      const response = await authApi.login(email, password);
      // The C# backend sends PascalCase keys: { Token, User }
      await saveSession(response.data.Token, response.data.User);
    } catch (error) {
      throw new Error(
        error.response?.data?.error || 'Login failed. Please try again.'
      );
    }
  };

  const register = async (email, password) => {
    try {
      const response = await authApi.register(email, password);
      await saveSession(response.data.Token, response.data.User);
    } catch (error) {
      throw new Error(
        error.response?.data?.error || 'Registration failed. Please try again.'
      );
    }
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['jwt_token', 'user']);
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isAuthLoading, user, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
