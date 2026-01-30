import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AdminContextType {
  isAdmin: boolean;
  adminToken: string | null;
  adminEmail: string | null;
  login: (email: string, token: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider = ({ children }: { children: ReactNode }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const token = await AsyncStorage.getItem('admin_token');
      const email = await AsyncStorage.getItem('admin_email');
      if (token && email) {
        setAdminToken(token);
        setAdminEmail(email);
        setIsAdmin(true);
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    }
  };

  const login = async (email: string, token: string) => {
    try {
      await AsyncStorage.setItem('admin_token', token);
      await AsyncStorage.setItem('admin_email', email);
      setAdminToken(token);
      setAdminEmail(email);
      setIsAdmin(true);
    } catch (error) {
      console.error('Error saving admin data:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('admin_token');
      await AsyncStorage.removeItem('admin_email');
      setAdminToken(null);
      setAdminEmail(null);
      setIsAdmin(false);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  return (
    <AdminContext.Provider value={{ isAdmin, adminToken, adminEmail, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
