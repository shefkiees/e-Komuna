import * as Notifications from 'expo-notifications';

export async function initNotifications() {
    await Notifications.requestPermissionsAsync();
}

export async function testNotification() {
    await Notifications.scheduleNotificationAsync({
        content: {
            title: 'Test ',
            body: 'Notifications janë aktive',
        },
        trigger: { seconds: 5 },
    });
}
