import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

export interface AdminUser {
  id: number;
  firebase_uid: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'DEALER' | 'CUSTOMER';
  status: string;
}

interface AdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<AdminUser>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType>({} as AdminAuthContextType);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('admin_token');
    const storedAdmin = localStorage.getItem('admin_user');

    if (storedToken && storedAdmin) {
      try {
        setToken(storedToken);
        setAdmin(JSON.parse(storedAdmin));
      } catch (e) {
        console.warn('Failed restoring admin session', e);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const devAdminToken = 'dev_mock_admin';

      // Call auth sync with dev admin token
      const res = await api.post(
        '/auth/sync',
        {
          name: 'Master Administrator',
          role: 'ADMIN',
          email: email || 'admin@waterpurifier.com'
        },
        {
          headers: { Authorization: `Bearer ${devAdminToken}` }
        }
      );

      const user = res.data.data;
      if (user.role !== 'ADMIN') {
        throw new Error('Access denied. This account does not possess ADMIN authorization.');
      }

      setAdmin(user);
      setToken(devAdminToken);
      localStorage.setItem('admin_token', devAdminToken);
      localStorage.setItem('admin_user', JSON.stringify(user));

      return user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setAdmin(null);
    setToken(null);
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/login';
  };

  return (
    <AdminAuthContext.Provider value={{ admin, token, isLoading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);
