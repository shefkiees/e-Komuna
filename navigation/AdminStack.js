import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Admin Screens
import AdminScreen from '../screens/AdminScreen';
import AdminRequestsScreen from '../screens/AdminRequestsScreen';
import AdminFeedbackScreen from '../screens/AdminFeedbackScreen';
import AdminReportsScreen from '../screens/AdminReportsScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import AdminAnnouncementsScreen from '../screens/AdminAnnouncementsScreen';
import AdminSettingsScreen from '../screens/AdminSettingsScreen';
import AdminLogsScreen from '../screens/AdminLogsScreen';

// Profile & Settings Screens
import ProfileScreen from '../screens/ProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import PrivacyScreen from '../screens/PrivacyScreen';
import NotificationSettingsScreen from '../screens/NotificationSettingsScreen';

// User Activity & About App
import UserActivityScreen from '../screens/UserActivityScreen';
import AboutAppScreen from '../screens/AboutAppScreen';
import HelpFAQScreen from '../screens/HelpFAQScreen';

const Stack = createNativeStackNavigator();

export default function AdminStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
                animation: 'slide_from_right'
            }}
        >
            {/* Admin Screens */}
            <Stack.Screen name="AdminHome" component={AdminScreen} />
            <Stack.Screen name="AdminRequests" component={AdminRequestsScreen} />
            <Stack.Screen name="AdminFeedback" component={AdminFeedbackScreen} />
            <Stack.Screen name="AdminReports" component={AdminReportsScreen} />
            <Stack.Screen name="AdminUsers" component={AdminUsersScreen} />
            <Stack.Screen name="PostAnnouncement" component={AdminAnnouncementsScreen} />
            <Stack.Screen name="Settings" component={AdminSettingsScreen} />

            {/* Profile & Settings */}
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="Privacy" component={PrivacyScreen} />
            <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />

            {/* User Activity, About & Help in a Group */}
            <Stack.Group>
                <Stack.Screen name="UserActivity" component={UserActivityScreen} />
                <Stack.Screen name="AboutApp" component={AboutAppScreen} />
                <Stack.Screen name="HelpFAQ" component={HelpFAQScreen} />
            </Stack.Group>

            {/* Logs */}
            <Stack.Screen name="AdminLogs" component={AdminLogsScreen} />
        </Stack.Navigator>
    );
}
