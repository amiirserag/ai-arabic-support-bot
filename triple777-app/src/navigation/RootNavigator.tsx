import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/authStore';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { OTPScreen } from '../screens/auth/OTPScreen';
import { CustomerNavigator } from './CustomerNavigator';
import { StaffNavigator } from './StaffNavigator';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const { session, member, isGuest } = useAuthStore();

  const isAuthenticated = !!session || isGuest;
  const isStaff = member?.is_staff || member?.is_owner;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      {!isAuthenticated ? (
        /* Auth screens */
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="OTP" component={OTPScreen} />
        </>
      ) : isStaff ? (
        /* Staff portal */
        <Stack.Screen name="Staff" component={StaffNavigator} />
      ) : (
        /* Customer app */
        <Stack.Screen name="Customer" component={CustomerNavigator} />
      )}
    </Stack.Navigator>
  );
}
