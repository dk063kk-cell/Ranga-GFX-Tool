import React from 'react';
import { Stack } from 'expo-router';
import { AdminProvider } from '../contexts/AdminContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <AdminProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0a0a0a' },
        animation: 'slide_from_right',
      }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="admin" />
      </Stack>
    </AdminProvider>
  );
}
