import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    View,
    Text,
    StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../lib/supabase';

import Header from '../screens/Header';
import SearchBar from '../screens/SearchBar';
import NotificationCard from '../screens/NotificationCard';
import QuickServiceCard from '../screens/QuickServiceCard';

export default function UserHomeScreen({ navigation }) {
    const [announcements, setAnnouncements] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    // === Fetch Njoftimet nga Supabase ===
    const fetchAnnouncements = async () => {
        const { data, error } = await supabase
            .from('announcements')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) setAnnouncements(data);
    };

    // === LISTA E SHËRBIMEVE ===
    const services = [
        { id: 1, title: 'Raporto Problem', icon: 'camera-outline', screen: 'ReportProblem' },
        { id: 2, title: 'Kërko Dokumente', icon: 'document-text-outline', screen: 'Documents' },
        { id: 3, title: 'Kalendari', icon: 'calendar-outline', screen: 'Calendar' },
        { id: 4, title: 'Kontakt', icon: 'call-outline', screen: 'Contact' },
        { id: 5, title: 'Statusi i Kërkesave', icon: 'clipboard-outline', screen: 'Requests' },
        { id: 6, title: 'Ankesa & Sugjerime', icon: 'chatbubble-ellipses-outline', screen: 'Feedback' },
    ];

    // === FILTER SEARCH ===
    const filteredServices = services.filter(service =>
        service.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <SafeAreaView style={styles.safe}>
            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
            >
                {/* HEADER */}
                <Header />

                {/* SEARCH BAR */}
                <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                />

                {/* NJOFTIMET */}
                <Text style={styles.sectionTitle}>Njoftimet e Fundit</Text>
                {announcements.length === 0 ? (
                    <Text style={styles.emptyText}>Nuk ka njoftime të reja.</Text>
                ) : (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {announcements.map(item => (
                            <View key={item.id} style={styles.cardWrapper}>
                                <NotificationCard
                                    title={item.title}
                                    subtitle={item.description}
                                    color={item.color || '#A7D8F5'}
                                />
                            </View>
                        ))}
                    </ScrollView>
                )}

                {/* SHËRBIMET */}
                <Text style={styles.sectionTitle}>Shërbimet e Shpejta</Text>
                <View style={styles.grid}>
                    {filteredServices.length === 0 ? (
                        <Text style={styles.emptyText}>
                            Asnjë shërbim nuk u gjet.
                        </Text>
                    ) : (
                        filteredServices.map(item => (
                            <QuickServiceCard
                                key={item.id}
                                title={item.title}
                                icon={item.icon}
                                onPress={() => navigation.navigate(item.screen)}
                            />
                        ))
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: '#F6F8FA',
    },
    container: {
        flex: 1,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginVertical: 16,
        color: '#1E293B',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    emptyText: {
        color: '#94A3B8',
        textAlign: 'center',
        marginBottom: 12,
        width: '100%',
    },
    cardWrapper: {
        marginRight: 12,
    },
});
