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
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import OtpVerificationScreen from '../screens/OtpVerificationScreen';
import SetPasswordScreen from '../screens/SetPasswordScreen';

import UserStack from './UserStack';
import AdminStack from './AdminStack';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
    const { user, role, loading, appReady } = useAuth(); // ✅ përdorim appReady
    const [showSplash, setShowSplash] = useState(true);

    // ✅ Splash screen vetëm herën e parë
    useEffect(() => {
        if (appReady) {
            const timer = setTimeout(() => setShowSplash(false), 1000); // opsionale, 1 sek
            return () => clearTimeout(timer);
        }
    }, [appReady]);

    console.log('RootNavigator state:', { loading, showSplash, hasUser: !!user, role });

    // 🔹 Shfaq Splash screen vetëm derisa app të jetë gati ose flag showSplash aktiv
    if (!appReady || showSplash) {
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
                            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
                            <Stack.Screen name="OtpVerification" component={OtpVerificationScreen} />
                            <Stack.Screen name="SetPassword" component={SetPasswordScreen} />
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
