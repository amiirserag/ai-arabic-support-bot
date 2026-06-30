import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Triple777',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF2D6B',
    });
    await Notifications.setNotificationChannelAsync('events', {
      name: 'Events & Sports',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#9B30FF',
    });
    await Notifications.setNotificationChannelAsync('rewards', {
      name: 'Rewards & Offers',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#FFD700',
    });
  }

  const token = await Notifications.getExpoPushTokenAsync();
  return token.data;
}

export async function scheduleLocalNotification(
  title: string,
  body: string,
  triggerSeconds: number = 0
): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: triggerSeconds > 0 ? { seconds: triggerSeconds } : null,
  });
}

export const NOTIFICATION_TEMPLATES = {
  welcome: (name: string) => ({
    title: 'Welcome to Triple777! 🎉',
    body: `Hey ${name}! Your membership is active. Start earning rewards today.`,
  }),
  tierUpgrade: (tier: string) => ({
    title: `You've reached ${tier}! 🏆`,
    body: 'Congratulations! Unlock your exclusive benefits now.',
  }),
  eventReminder: (eventName: string, minutesBefore: number) => ({
    title: `${eventName} starts soon!`,
    body: `Doors open in ${minutesBefore} minutes. Don't miss it.`,
  }),
  sportsAlert: (match: string) => ({
    title: 'Match Day at Triple777',
    body: `${match} is showing tonight. Reserve your spot!`,
  }),
  rewardExpiry: (rewardName: string) => ({
    title: 'Reward expiring soon',
    body: `Your ${rewardName} reward expires in 24 hours. Use it now!`,
  }),
  nearNextTier: (tierName: string, amount: number) => ({
    title: `Almost there!`,
    body: `Spend AED ${amount} more to reach ${tierName} status.`,
  }),
  inactiveReminder: () => ({
    title: 'We miss you at Triple777!',
    body: 'There\'s a big match tonight. Come join us.',
  }),
};
