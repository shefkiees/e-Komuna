import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    TextInput,
    ActivityIndicator,
    StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function DocumentsScreen({ navigation }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filtro dokumentet bazuar në search query
    const filteredDocs = useMemo(() => {
        if (!searchQuery.trim()) return documents;

        const query = searchQuery.toUpperCase();
        return documents.filter(item =>
            item.name?.toUpperCase().includes(query) ||
            item.description?.toUpperCase().includes(query) ||
            item.category?.toUpperCase().includes(query)
        );
    }, [documents, searchQuery]);

    // Fetch dokumentet
    useEffect(() => {
        fetchDocuments();
    }, []);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from('document_types')
                .select('*')
                .eq('is_active', true)
                .order('name', { ascending: true });

            if (error) throw error;

            setDocuments(data || []);
        } catch (err) {
            console.error('Gabim gjatë nxjerrjes së dokumenteve:', err);
            setError('Dështoi nxjerrja e dokumenteve. Ju lutem provoni përsëri.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (text) => {
        setSearchQuery(text);
    };

    const handleDocumentPress = (item) => {
        navigation.navigate('DocumentDetails', { document: item });
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View style={styles.headerContent}>
                <View style={styles.titleRow}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="document-text" size={28} color="#0055A4" />
                    </View>
                    <Text style={styles.headerTitle}>E-Shërbimet</Text>
                </View>

                <Text style={styles.headerSubtitle}>Zgjidhni dokumentin për të aplikuar</Text>

                <View style={styles.searchBar}>
                    <Ionicons
                        name="search"
                        size={20}
                        color="#8E8E93"
                        style={styles.searchIcon}
                    />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Kërko dokumentin..."
                        placeholderTextColor="#8E8E93"
                        value={searchQuery}
                        onChangeText={handleSearch}
                        clearButtonMode="while-editing"
                    />
                </View>
            </View>
        </View>
    );

    const renderDocumentCard = ({ item }) => (
        <TouchableOpacity
            style={styles.documentCard}
            activeOpacity={0.7}
            onPress={() => handleDocumentPress(item)}
        >
            <View style={styles.cardContent}>
                <View style={styles.cardIconContainer}>
                    <Ionicons
                        name={item.icon || 'document-text-outline'}
                        size={28}
                        color="#0055A4"
                    />
                </View>

                <View style={styles.cardTextContainer}>
                    <Text style={styles.documentName} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Text style={styles.documentDescription} numberOfLines={2}>
                        {item.description}
                    </Text>

                    <View style={styles.cardFooter}>
                        <View style={styles.categoryContainer}>
                            <Text style={styles.categoryText}>
                                {item.category}
                            </Text>
                        </View>
                        <View style={styles.freeBadge}>
                            <Text style={styles.freeText}>Pa pagesë</Text>
                        </View>
                    </View>
                </View>

                <Ionicons
                    name="chevron-forward"
                    size={22}
                    color="#C7C7CC"
                    style={styles.chevronIcon}
                />
            </View>
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={64} color="#E0E0E0" />
            <Text style={styles.emptyStateTitle}>
                {searchQuery ? 'Nuk u gjet asnjë dokument' : 'Nuk ka dokumente'}
            </Text>
            <Text style={styles.emptyStateText}>
                {searchQuery
                    ? 'Provoni një kërkim tjetër'
                    : 'Nuk ka dokumente të disponueshme për momentin'
                }
            </Text>
            {searchQuery && (
                <TouchableOpacity
                    style={styles.clearSearchButton}
                    onPress={() => setSearchQuery('')}
                >
                    <Text style={styles.clearSearchText}>Pastro kërkimin</Text>
                </TouchableOpacity>
            )}
        </View>
    );

    const renderErrorState = () => (
        <View style={styles.errorState}>
            <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
            <Text style={styles.errorStateTitle}>Gabim në ngarkim</Text>
            <Text style={styles.errorStateText}>{error}</Text>
            <TouchableOpacity
                style={styles.retryButton}
                onPress={fetchDocuments}
            >
                <Text style={styles.retryButtonText}>Provo përsëri</Text>
            </TouchableOpacity>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <StatusBar barStyle="dark-content" />
                <ActivityIndicator size="large" color="#0055A4" />
                <Text style={styles.loadingText}>Duke ngarkuar dokumentet...</Text>
            </View>
        );
    }

    if (error && documents.length === 0) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" />
                {renderHeader()}
                {renderErrorState()}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {renderHeader()}

            <FlatList
                data={filteredDocs}
                keyExtractor={item => item.id.toString()}
                renderItem={renderDocumentCard}
                contentContainerStyle={[
                    styles.listContainer,
                    filteredDocs.length === 0 && styles.emptyListContainer
                ]}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmptyState}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },

    // Header styles
    header: {
        backgroundColor: '#F8F9FA',
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5EA',
    },
    headerContent: {
        paddingHorizontal: 20,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    iconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#E8F1FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#1A1A1A',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#666666',
        marginBottom: 24,
        lineHeight: 22,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 52,
        borderWidth: 1,
        borderColor: '#E5E5EA',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#1A1A1A',
        paddingVertical: 8,
    },

    // Document card styles
    listContainer: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 40,
    },
    emptyListContainer: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    documentCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    cardIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 12,
        backgroundColor: '#E8F1FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    cardTextContainer: {
        flex: 1,
        marginRight: 12,
    },
    documentName: {
        fontSize: 17,
        fontWeight: '600',
        color: '#1A1A1A',
        marginBottom: 4,
    },
    documentDescription: {
        fontSize: 14,
        color: '#666666',
        lineHeight: 18,
        marginBottom: 12,
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    categoryContainer: {
        backgroundColor: '#F2F2F7',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#666666',
        textTransform: 'uppercase',
    },
    freeBadge: {
        backgroundColor: '#E8F8F0',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    freeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#00A86B',
    },
    chevronIcon: {
        opacity: 0.7,
    },
    separator: {
        height: 12,
    },

    // Loading state
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666666',
    },

    // Empty state
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyStateTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1A1A1A',
        marginTop: 24,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptyStateText: {
        fontSize: 16,
        color: '#666666',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    clearSearchButton: {
        backgroundColor: '#0055A4',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    clearSearchText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },

    // Error state
    errorState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    errorStateTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1A1A1A',
        marginTop: 24,
        marginBottom: 8,
    },
    errorStateText: {
        fontSize: 16,
        color: '#666666',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    retryButton: {
        backgroundColor: '#0055A4',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    retryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});