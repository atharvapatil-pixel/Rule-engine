import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '@/services/authService';
import { storage } from '@/lib/storage';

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
    const storedToken = storage.getToken();
    const storedUser = storage.getUser();

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(storedUser);
    } else if (storedToken) {
      // If we have a token but no user, we might need to fetch /me or decode
      // But for now, we'll just clear it to be safe or try decoding user_id
      try {
        let payload = storedToken;
        if (storedToken.includes('.')) {
          payload = storedToken.split('.')[1];
        }
        const decoded = JSON.parse(atob(payload));
        if (decoded) {
          // Note: This only has user_id, not full user info
          // Realistically, we'd call an API here.
          setUser({ id: decoded.user_id } as any);
          setToken(storedToken);
        }
      } catch (e) {
        storage.removeToken();
      }
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await authService.login(username, password)
      setUser(response.user)
      setToken(response.access_token)
      storage.setToken(response.access_token)
      storage.setUser(response.user)
      return response
    } catch (error) {
      throw error
    }
  }

  const register = async (userData: any) => {
    try {
      // Ensure grade is an integer if present
      const formattedData = {
        ...userData,
        grade: userData.grade ? parseInt(userData.grade, 10) : undefined
      }
      const response = await authService.register(formattedData)
      setUser(response.user)
      setToken(response.access_token)
      storage.setToken(response.access_token)
      storage.setUser(response.user)
      return response
    } catch (error) {
      throw error
    }
  }

  const logout = () => {
    authService.logout();
    storage.removeToken();
    storage.removeUser();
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
