import axios from 'axios';
import Constants from 'expo-constants';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Config {
  id: string;
  name: string;
  description: string;
  tutorial_link: string;
  download_link: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppSettings {
  id: string;
  maintenance_mode: boolean;
  maintenance_message: string;
  telegram_link: string;
  youtube_link: string;
}

export interface AdminLoginResponse {
  email: string;
  token: string;
}

// Public APIs
export const getActiveConfigs = async (): Promise<Config[]> => {
  const response = await api.get('/configs');
  return response.data;
};

export const getAppSettings = async (): Promise<AppSettings> => {
  const response = await api.get('/settings');
  return response.data;
};

export const registerDeviceToken = async (token: string, platform: string) => {
  const response = await api.post('/device-token', { token, platform });
  return response.data;
};

// Admin APIs
export const adminLogin = async (email: string, password: string): Promise<AdminLoginResponse> => {
  const response = await api.post('/admin/login', { email, password });
  return response.data;
};

export const getAllConfigsAdmin = async (token: string): Promise<Config[]> => {
  const response = await api.get('/admin/configs', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const createConfig = async (token: string, config: Omit<Config, 'id' | 'created_at' | 'updated_at'>): Promise<Config> => {
  const response = await api.post('/admin/configs', config, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const updateConfig = async (token: string, configId: string, config: Partial<Config>): Promise<Config> => {
  const response = await api.put(`/admin/configs/${configId}`, config, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const deleteConfig = async (token: string, configId: string): Promise<void> => {
  await api.delete(`/admin/configs/${configId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const updateAppSettings = async (token: string, settings: Partial<AppSettings>): Promise<AppSettings> => {
  const response = await api.put('/admin/settings', settings, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const sendPushNotification = async (token: string, title: string, message: string): Promise<any> => {
  const response = await api.post('/admin/notifications/send', { title, message }, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export default api;
