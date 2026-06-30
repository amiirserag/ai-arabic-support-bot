import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '../constants/colors';
import { HomeScreen } from '../screens/customer/HomeScreen';
import { MembershipCardScreen } from '../screens/customer/MembershipCardScreen';
import { RewardsScreen } from '../screens/customer/RewardsScreen';
import { LiveSportsScreen } from '../screens/customer/LiveSportsScreen';
import { EventsScreen } from '../screens/customer/EventsScreen';
import { ArcadeScreen } from '../screens/customer/ArcadeScreen';
import { ProfileScreen } from '../screens/customer/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ emoji, label, focused }: { emoji: string; label: string; focused: boolean }) {
  return (
    <View style={tabStyles.item}>
      <Text style={[tabStyles.emoji, focused && tabStyles.emojiActive]}>{emoji}</Text>
      <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>{label}</Text>
    </View>
  );
}

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: tabStyles.bar,
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" label="Home" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="MemberCard"
        component={MembershipCardScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🪪" label="Card" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Rewards"
        component={RewardsScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🎁" label="Rewards" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Arcade"
        component={ArcadeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🕹️" label="Arcade" focused={focused} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👤" label="Profile" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function CustomerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={HomeTabs} />
      <Stack.Screen name="LiveSports" component={LiveSportsScreen} />
      <Stack.Screen name="Events" component={EventsScreen} />
      <Stack.Screen name="Notifications" component={NotificationsPlaceholder} />
    </Stack.Navigator>
  );
}

function NotificationsPlaceholder({ navigation }: any) {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.darkBg, padding: 20, paddingTop: 80 }}>
      <TouchableableBack navigation={navigation} />
      <Text style={{ color: Colors.white, fontSize: 22, fontWeight: '800', marginTop: 12 }}>
        Notifications
      </Text>
      <View style={{ marginTop: 24, gap: 12 }}>
        {[
          { icon: '🎉', title: 'Welcome to Triple777!', time: 'Just now' },
          { icon: '⚽', title: "Tonight's UCL match starts at 8 PM", time: '2h ago' },
          { icon: '🎁', title: 'New reward unlocked: VIP Seating', time: '1d ago' },
        ].map((n, i) => (
          <View key={i} style={{ backgroundColor: Colors.cardBg, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: Colors.gray700, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 24 }}>{n.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: Colors.white, fontSize: 14, fontWeight: '600' }}>{n.title}</Text>
              <Text style={{ color: Colors.gray500, fontSize: 12, marginTop: 2 }}>{n.time}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function TouchableableBack({ navigation }: any) {
  const { TouchableOpacity } = require('react-native');
  return (
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <Text style={{ color: Colors.gray300, fontSize: 15 }}>← Back</Text>
    </TouchableOpacity>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    position: 'absolute',
    backgroundColor: Colors.gray900,
    borderTopColor: Colors.gray700,
    borderTopWidth: 1,
    height: 80,
    paddingBottom: 16,
  },
  item: {
    alignItems: 'center',
    gap: 3,
    paddingTop: 8,
  },
  emoji: {
    fontSize: 22,
    opacity: 0.5,
  },
  emojiActive: {
    opacity: 1,
  },
  label: {
    fontSize: 10,
    color: Colors.gray500,
    fontWeight: '500',
  },
  labelActive: {
    color: Colors.neonPink,
    fontWeight: '700',
  },
});
