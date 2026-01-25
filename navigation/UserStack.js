import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import UserTabs from './UserTabs';
import PrivacyScreen from '../screens/PrivacyScreen';

import ReportProblemScreen from '../screens/ReportProblemScreen';
import DocumentsScreen from '../screens/DocumentsScreen';
import CalendarScreen from '../screens/CalendarScreen';
import ContactScreen from '../screens/ContactScreen';
import RequestsScreen from '../screens/RequestsScreen';
import FeedbackScreen from '../screens/FeedbackScreen';
import DocumentDetailsScreen from '../screens/DocumentDetailsScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';

// New screens
import NotificationSettingsScreen from '../screens/NotificationSettingsScreen';
import UserActivityScreen from '../screens/UserActivityScreen';
import HelpFAQScreen from '../screens/HelpFAQScreen';
import AboutAppScreen from '../screens/AboutAppScreen';

const Stack = createNativeStackNavigator();

export default function UserStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
            }}
        >
            {/* MAIN TABS */}
            <Stack.Screen
                name="UserTabs"
                component={UserTabs}
            />

            {/* SCREENS */}
            <Stack.Screen
                name="ReportProblem"
                component={ReportProblemScreen}
            />

            <Stack.Screen
                name="Documents"
                component={DocumentsScreen}
            />

            <Stack.Screen
                name="DocumentDetails"
                component={DocumentDetailsScreen}
            />

            <Stack.Screen
                name="Calendar"
                component={CalendarScreen}
            />

            <Stack.Screen
                name="Contact"
                component={ContactScreen}
            />

            <Stack.Screen
                name="Requests"
                component={RequestsScreen}
            />

            <Stack.Screen
                name="Feedback"
                component={FeedbackScreen}
            />

            <Stack.Screen
                name="Privacy"
                component={PrivacyScreen}
            />

            {/* PROFILE */}
            <Stack.Screen
                name="ChangePassword"
                component={ChangePasswordScreen}
            />

            <Stack.Screen
                name="NotificationSettings"
                component={NotificationSettingsScreen}
            />

            <Stack.Screen
                name="UserActivity"
                component={UserActivityScreen}
            />

            <Stack.Screen
                name="HelpFAQ"
                component={HelpFAQScreen}
            />

            <Stack.Screen
                name="AboutApp"
                component={AboutAppScreen}
            />
        </Stack.Navigator>
    );
}
