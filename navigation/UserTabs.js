import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import UserHomeScreen from '../screens/UserHomeScreen';
import RequestsScreen from '../screens/RequestsScreen';
import FeedbackScreen from '../screens/FeedbackScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ContactScreen from '../screens/ContactScreen'; // ✅ SHTUAR

const Tab = createBottomTabNavigator();

export default function UserTabs() {
    return (
        <Tab.Navigator
            initialRouteName="Home"
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#1E88E5',
                tabBarInactiveTintColor: '#999',
                tabBarIcon: ({ color, size }) => {
                    let iconName;

                    switch (route.name) {
                        case 'Home':
                            iconName = 'home';
                            break;
                        case 'Kerkesa':
                            iconName = 'document-text';
                            break;
                        case 'Kontakt':
                            iconName = 'call';
                            break;
                        case 'Feedback':
                            iconName = 'chatbubble-ellipses';
                            break;
                        case 'Profili':
                            iconName = 'person';
                            break;
                        default:
                            iconName = 'ellipse';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Home" component={UserHomeScreen} />
            <Tab.Screen name="Kerkesa" component={RequestsScreen} />
            <Tab.Screen name="Kontakt" component={ContactScreen} />
            <Tab.Screen
                name="Feedback"
                component={FeedbackScreen}
                options={{ title: 'Ankesa' }}
            />
            <Tab.Screen name="Profili" component={ProfileScreen} />
        </Tab.Navigator>
    );
}
