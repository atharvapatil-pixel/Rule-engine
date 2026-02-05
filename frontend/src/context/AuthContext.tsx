import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '@/services/authService';

export interface User {
  sub?: string;
  username: string;
  role: 'employee' | 'manager' | 'admin';
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, password: string) => Promise<any>;
  register: (userData: any) => Promise<any>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = sessionStorage.getItem('access_token');
    if (storedToken) {
      // For now, we still decode the token locally for the user data 
      // In a real scenario, we might call a /me endpoint
      try {
        let payload = storedToken;
        if (storedToken.includes('.')) {
          // Standard JWT: grab the payload (middle part)
          payload = storedToken.split('.')[1];
        }
        const userData = JSON.parse(atob(payload));
        if (userData) {
          setUser(userData);
          setToken(storedToken);
        }
      } catch (e) {
        sessionStorage.removeItem('access_token');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await authService.login(username, password)
      setUser(response.user)
      setToken(response.access_token)
      sessionStorage.setItem("access_token", response.access_token)
      return response
    } catch (error) {
      throw error
    }
  }

  const register = async (userData: any) => {
    try {
      const response = await authService.register(userData)
      setUser(response.user)
      setToken(response.access_token)
      sessionStorage.setItem("access_token", response.access_token)
      return response
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  const value = {
    user,
    token,
    login,
    register,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
