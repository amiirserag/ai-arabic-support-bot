import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StaffDashboardScreen } from '../screens/staff/StaffDashboardScreen';
import { QRScannerScreen } from '../screens/staff/QRScannerScreen';
import { MemberLookupScreen } from '../screens/staff/MemberLookupScreen';

const Stack = createNativeStackNavigator();

export function StaffNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StaffDashboard" component={StaffDashboardScreen} />
      <Stack.Screen name="QRScanner" component={QRScannerScreen} />
      <Stack.Screen name="MemberLookup" component={MemberLookupScreen} />
    </Stack.Navigator>
  );
}
