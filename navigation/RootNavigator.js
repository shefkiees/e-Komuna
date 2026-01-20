import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuth } from '../contexts/AuthContext';

import SplashScreen from '../screens/SplashScreen';
import LandingScreen from '../screens/LandingScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import PrivacyScreen from '../screens/PrivacyScreen';

import UserStack from './UserStack';
import AdminStack from './AdminStack';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
    const { user, role, loading } = useAuth(); // ❌ hiq isLoggedIn
    const [showSplash, setShowSplash] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setShowSplash(false);
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    if (loading || showSplash) {
        return <SplashScreen />;
    }

    return (
        <SafeAreaProvider>
            <NavigationContainer>
                <Stack.Navigator
                    screenOptions={{
                        headerShown: false,
                        gestureEnabled: false,
                    }}
                >
                    {!user ? (
                        <>
                            <Stack.Screen name="Landing" component={LandingScreen} />
                            <Stack.Screen name="Login" component={LoginScreen} />
                            <Stack.Screen name="Register" component={RegisterScreen} />
                            <Stack.Screen name="Privacy" component={PrivacyScreen} />
                        </>
                    ) : role === 'admin' ? (
                        <Stack.Screen name="AdminStack" component={AdminStack} />
                    ) : (
                        <Stack.Screen name="UserStack" component={UserStack} />
                    )}
                </Stack.Navigator>
            </NavigationContainer>
        </SafeAreaProvider>
    );
}
