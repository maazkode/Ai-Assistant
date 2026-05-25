import {
    getMessaging,
    requestPermission,
    hasPermission,
    getToken,
    onMessage,
    onNotificationOpenedApp,
    getInitialNotification,
    setBackgroundMessageHandler,
    AuthorizationStatus,
} from '@react-native-firebase/messaging';

import {
    getFirestore,
    doc,
    setDoc,
    updateDoc,
    arrayUnion,
    arrayRemove,
} from '@react-native-firebase/firestore';

import { PermissionsAndroid, Platform } from 'react-native';

const usePushNotification = () => {
    const messaging = getMessaging();
    const db = getFirestore();

    // ✅ REQUEST NOTIFICATION PERMISSION (MODULAR v22+)
    const requestUserPermission = async () => {
        try {
            const androidVersion =
                typeof Platform.Version === 'string'
                    ? parseInt(Platform.Version, 10)
                    : Platform.Version;

            // Android 13+ permission
            if (Platform.OS === 'android' && androidVersion >= 33) {
                const hasPerm = await PermissionsAndroid.check(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
                );

                if (!hasPerm) {
                    await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
                    );
                }
            }

            // Firebase permission (Modular API)
            const authStatus = await requestPermission(messaging);

            const enabled =
                authStatus === AuthorizationStatus.AUTHORIZED ||
                authStatus === AuthorizationStatus.PROVISIONAL;

            console.log('📱 Permission status:', authStatus);

            return enabled;
        } catch (error) {
            console.error('❌ Permission error:', error);
            return false;
        }
    };

    // ✅ GET FCM TOKEN (MODULAR v22+)
    const getFCMToken = async () => {
        try {
            const authStatus = await hasPermission(messaging);

            if (
                authStatus !== AuthorizationStatus.AUTHORIZED &&
                authStatus !== AuthorizationStatus.PROVISIONAL
            ) {
                const granted = await requestUserPermission();
                if (!granted) return null;
            }

            const fcmToken = await getToken(messaging);

            console.log('🔥 FCM Token:', fcmToken);

            return fcmToken || null;
        } catch (error: any) {
            console.log('❌ Token error:', error.message);
            return null;
        }
    };

    // ✅ FOREGROUND
    const listenToForegroundNotifications = async () => {
        return onMessage(messaging, async remoteMessage => {
            console.log('📩 FOREGROUND:', remoteMessage);
        });
    };

    // ✅ BACKGROUND
    const listenToBackgroundNotifications = async () => {
        return setBackgroundMessageHandler(messaging, async remoteMessage => {
            console.log('📩 BACKGROUND:', remoteMessage);
        });
    };

    // ✅ OPEN FROM BACKGROUND
    const onNotificationOpenedAppFromBackground = async () => {
        return onNotificationOpenedApp(messaging, async remoteMessage => {
            console.log('📩 OPENED FROM BACKGROUND:', remoteMessage);
        });
    };

    // ✅ OPEN FROM QUIT
    const onNotificationOpenedAppFromQuit = async () => {
        const message = await getInitialNotification(messaging);

        if (message) {
            console.log('📩 OPENED FROM QUIT:', message);
        }
    };

    return {
        requestUserPermission,
        getFCMToken,
        listenToForegroundNotifications,
        listenToBackgroundNotifications,
        onNotificationOpenedAppFromBackground,
        onNotificationOpenedAppFromQuit,
    };
};




export default usePushNotification;