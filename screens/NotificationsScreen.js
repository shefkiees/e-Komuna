import React, { useEffect, useState } from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import NotificationCard from './NotificationCard';

export default function NotificationsScreen() {
    const [announcements, setAnnouncements] = useState([]);

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        const { data, error } = await supabase
            .from('announcements')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error) setAnnouncements(data);
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Të gjitha njoftimet</Text>

            {announcements.map(item => (
                <NotificationCard
                    key={item.id}
                    title={item.title}
                    subtitle={item.description}
                    color={item.color || '#A7D8F5'}
                />
            ))}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#F6F8FA',
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 20,
    },
});
