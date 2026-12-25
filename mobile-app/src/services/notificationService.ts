import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { doc, updateDoc } from 'firebase/firestore';
import { ADMIN_API_URL, db } from '@/config/firebase';
import type { NotifyPayload } from '@shared/models';

// Configure foreground push banners so alerts drop down visibly during live demo
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerAndSavePushToken(uid: string): Promise<string | null> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('califnco-orders', {
        name: 'Orders & Service Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0284c7',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return null;
    }

    let token: string | null = null;
    try {
      // Try native FCM device token first (works on standalone Android APK)
      const deviceToken = await Notifications.getDevicePushTokenAsync();
      if (typeof deviceToken?.data === 'string') {
        token = deviceToken.data;
      }
    } catch {
      // Fallback to Expo Push Token in Expo Go
      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId ??
        Constants.easConfig?.projectId;
      const expoToken = await Notifications.getExpoPushTokenAsync(
        projectId ? { projectId } : undefined
      );
      token = expoToken.data;
    }

    if (token && db) {
      await updateDoc(doc(db, 'users', uid), { fcmToken: token }).catch(() => {});
    }

    return token;
  } catch {
    return null;
  }
}

export async function dispatchOrderNotification(payload: NotifyPayload) {
  const res = await fetch(`${ADMIN_API_URL}/api/notify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}
