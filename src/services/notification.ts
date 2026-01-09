import messaging from '@react-native-firebase/messaging';
import { Alert, Platform, PermissionsAndroid } from 'react-native';
import Toast from 'react-native-toast-message';
import { api } from './api';

class NotificationService {
    /* -------------------------------------------------------------------------- */
    /*                                Permissions                                 */
    /* -------------------------------------------------------------------------- */
    async requestUserPermission() {
        if (Platform.OS === 'ios') {
            const authStatus = await messaging().requestPermission();
            const enabled =
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL;

            if (enabled) {
                this.getFCMToken();
            }
        } else {
            // Android 13+ requires explicit permission
            if (typeof Platform.Version === 'number' && Platform.Version >= 33) {
                const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
                if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                    this.getFCMToken();
                }
            } else {
                this.getFCMToken();
            }
        }
    }

    /* -------------------------------------------------------------------------- */
    /*                                Token Management                            */
    /* -------------------------------------------------------------------------- */
    async getFCMToken() {
        try {
            const token = await messaging().getToken();
            await this.saveTokenToBackend(token);
        } catch (error) {
            console.error('Failed to get FCM token:', error);
        }
    }

    async saveTokenToBackend(token: string) {
        try {
            await api.post('/users/fcm', { fcmToken: token });
        } catch (error) {
            console.error('Error saving FCM token:', error);
        }
    }

    listenForTokenRefresh() {
        return messaging().onTokenRefresh(token => {
            this.saveTokenToBackend(token);
        });
    }

    /* -------------------------------------------------------------------------- */
    /*                                Message Handler                             */
    /* -------------------------------------------------------------------------- */
    listenForForegroundMessages() {
        return messaging().onMessage(async remoteMessage => {
            Toast.show({
                type: 'info',
                text1: remoteMessage.notification?.title || 'New Message',
                text2: remoteMessage.notification?.body || '',
                position: 'top',
                visibilityTime: 4000,
                autoHide: true,
                topOffset: 40,
                onPress: () => {
                    // Navigate if needed
                }
            });
        });
    }
}

export const notificationService = new NotificationService();
