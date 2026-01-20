// navigation/AdminStack.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminScreen from '../screens/AdminScreen';

const Stack = createNativeStackNavigator();

export default function AdminStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="AdminHome"
                component={AdminScreen}
                options={{ headerShown: false }} // opsionale: header custom brenda AdminScreen
            />
        </Stack.Navigator>
    );
}
