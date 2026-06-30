import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { supabase } from './src/services/supabase';
import { useAuthStore } from './src/store/authStore';
import { SplashScreen } from './src/screens/auth/SplashScreen';
import { RootNavigator } from './src/navigation/RootNavigator';
import { registerForPushNotifications } from './src/services/notifications';
import { Colors } from './src/constants/colors';

export default function App() {
  const { setSession, setMember, setLoading, isLoading } = useAuthStore();
  const [showSplash, setShowSplash] = useState(true);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    // Restore session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);

      if (session?.user) {
        supabase
          .from('members')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data }) => {
            if (data) setMember(data as any);
          });
      }

      setLoading(false);
    });

    // Listen for auth changes
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);

        if (session?.user) {
          const { data } = await supabase
            .from('members')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (data) setMember(data as any);
        } else {
          setMember(null);
        }
      }
    );

    // Register push notifications (non-blocking)
    registerForPushNotifications().catch(() => {});

    return () => listener.subscription.unsubscribe();
  }, []);

  // Show splash until both animation done and session loaded
  const readyToShow = splashDone && !isLoading;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={Colors.black} />

        {showSplash && !readyToShow ? (
          <SplashScreen onAnimationComplete={() => setSplashDone(true)} />
        ) : (
          <NavigationContainer
            theme={{
              dark: true,
              colors: {
                primary: Colors.neonPink,
                background: Colors.darkBg,
                card: Colors.gray900,
                text: Colors.white,
                border: Colors.gray700,
                notification: Colors.neonPink,
              },
            }}
          >
            <RootNavigator />
          </NavigationContainer>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
