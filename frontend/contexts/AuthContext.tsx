import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/types/api';

interface AuthContextType {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

interface AuthContextType {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    checkAuthStatus();
    // Safety timeout: never stay stuck on loading
    const timeout = setTimeout(() => setIsAuthLoading(false), 2000);
    return () => clearTimeout(timeout);
  }, []);

  // When the API rejects our token (expired, or issued by a different
  // backend), drop back to the login screen instead of showing errors.
  useEffect(() => {
    let cancelled = false;
    import('@/services/api').then(({ setUnauthorizedHandler }) => {
      if (cancelled) return;
      setUnauthorizedHandler(() => {
        setUser(null);
        setIsAuthenticated(false);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      const userStr = await AsyncStorage.getItem('user');

      if (token && userStr) {
        setUser(JSON.parse(userStr));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Failed to check auth status:', error);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const { authApi } = await import('@/services/api');
      const response = await authApi.login(email, password);

      // Backend returns PascalCase: { Token, User }
      const { Token: token, User: userData } = response.data;

      await AsyncStorage.setItem('jwt_token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));

      setUser(userData);
      setIsAuthenticated(true);
    } catch (error: any) {
      console.error('Login failed:', error);
      const errorMessage = error.response?.data?.error || 'Login failed. Please try again.';
      throw new Error(errorMessage);
    }
  };

  const register = async (email: string, password: string) => {
    try {
      const { authApi } = await import('@/services/api');
      const response = await authApi.register(email, password);

      // Backend returns PascalCase: { Token, User }
      const { Token: token, User: userData } = response.data;

      await AsyncStorage.setItem('jwt_token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));

      setUser(userData);
      setIsAuthenticated(true);
    } catch (error: any) {
      console.error('Registration failed:', error);
      const errorMessage = error.response?.data?.error || 'Registration failed. Please try again.';
      throw new Error(errorMessage);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('jwt_token');
      await AsyncStorage.removeItem('user');

      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isAuthLoading,
        user,
        login,
        register,
        logout,
      }}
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
