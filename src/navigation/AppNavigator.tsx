import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import auth from '@react-native-firebase/auth';

import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { AdminDashboardScreen } from '../screens/admin/AdminDashboardScreen';
import { UserDashboardScreen } from '../screens/user/UserDashboardScreen';
import { ChatScreen } from '../screens/chat/ChatScreen';
import { RootState, AppDispatch } from '../store';
import { setUser } from '../store/slices/authSlice';
import { authService } from '../services/auth';
import { ActivityIndicator, View } from 'react-native';
import { theme } from '../theme';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
    const { isAuthenticated, user, loading } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch<AppDispatch>();
    const [initializing, setInitializing] = useState(true);

    /* -------------------------------------------------------------------------- */
    /*                                Auth Listener                               */
    /* -------------------------------------------------------------------------- */
    function onAuthStateChanged(firebaseUser: any) {
        if (firebaseUser) {
            authService.getUser(firebaseUser.uid).then(userData => {
                if (userData) {
                    dispatch(setUser(userData));
                } else {
                    dispatch(setUser(null));
                }
                if (initializing) setInitializing(false);
            });
        } else {
            dispatch(setUser(null));
            if (initializing) setInitializing(false);
        }
    }

    useEffect(() => {
        const subscriber = auth().onAuthStateChanged(onAuthStateChanged);
        return subscriber;
    }, []);

    /* -------------------------------------------------------------------------- */
    /*                             Notification Setup                             */
    /* -------------------------------------------------------------------------- */
    useEffect(() => {
        let unsubscribeForeground: (() => void) | undefined;
        let unsubscribeToken: (() => void) | undefined;

        const setupNotifications = async () => {
            if (user?.id) {
                const { notificationService } = await import('../services/notification');

                await notificationService.requestUserPermission();

                // Setups
                unsubscribeToken = notificationService.listenForTokenRefresh();
                unsubscribeForeground = notificationService.listenForForegroundMessages();
            }
        };

        setupNotifications();

        return () => {
            if (unsubscribeForeground) unsubscribeForeground();
            if (unsubscribeToken) unsubscribeToken();
        };
    }, [user?.id]);

    if (initializing) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!isAuthenticated ? (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Register" component={RegisterScreen} />
                    </>
                ) : user?.role === 'admin' ? (
                    <>
                        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
                        <Stack.Screen name="Chat" component={ChatScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="UserDashboard" component={UserDashboardScreen} />
                        <Stack.Screen name="Chat" component={ChatScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};
