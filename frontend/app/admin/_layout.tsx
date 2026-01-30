import React from 'react';
import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0a0a0a' },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="configs" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="maintenance" />
      <Stack.Screen name="links" />
    </Stack>
  );
}
