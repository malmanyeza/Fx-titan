import React from 'react';
import { Stack } from 'expo-router';

export default function HubLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: '#08111F' },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="academy" />
      <Stack.Screen name="resources" />
      <Stack.Screen name="market" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}
