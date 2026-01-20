import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    TextInput,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase'; 

export default function DocumentDetailsScreen({ route, navigation }) {
    const { document } = route.params; 

    // State për fushat dinamike dhe vlerat e formës
    const [fields, setFields] = useState([]);
    const [formValues, setFormValues] = useState({});
    const [loadingFields, setLoadingFields] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    

    // Fetch fushat dinamike kur hapet ekrani
    useEffect(() => {
        const fetchFields = async () => {
            const { data, error } = await supabase
                .from('document_fields')
                .select('*')
                .eq('document_type_id', document.id)
                .order('order_index', { ascending: true });

            if (error) {
                console.error(error);
                Alert.alert('Gabim', 'Nuk u arrit të merren detajet e formës.');
            } else {
                setFields(data);
            }
            setLoadingFields(false);
        };

        fetchFields();
    }, [document.id]);

    const handleInputChange = (fieldId, text) => {
        setFormValues(prev => ({
            ...prev,
            [fieldId]: text
        }));
    };

    const handleApply = async () => {
        // 1. Validimi: A janë plotësuar fushat required?
        const missingRequired = fields.filter(f => f.required && !formValues[f.id]);

        if (missingRequired.length > 0) {
            Alert.alert("Kujdes", "Ju lutemi plotësoni të gjitha fushat e detyrueshme (*).");
            return;
        }

        Alert.alert(
            "Konfirmim",
            `Dëshironi të aplikoni për ${document.name}?`,
            [
                { text: "Anulo", style: "cancel" },
                {
                    text: "Apliko Tani",
                    onPress: performSubmission
                }
            ]
        );
    };

    const performSubmission = async () => {
        setSubmitting(true);
        try {
            // A. Marrim User ID
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                Alert.alert("Gabim", "Duhet të jeni i kyçur për të aplikuar.");
                return;
            }

            // B. Krijojmë rekordin prind tek tabela 'documents'
            const { data: docData, error: docError } = await supabase
                .from('documents')
                .insert({
                    user_id: user.id,
                    document_type_id: document.id,
                    status: 'pending'
                })
                .select()
                .single();

            if (docError) throw docError;

            // C. Krijojmë vlerat tek tabela 'document_values'
            const valuesToInsert = Object.keys(formValues).map(fieldId => ({
                document_id: docData.id,
                field_id: fieldId,
                value: formValues[fieldId]
            }));

            if (valuesToInsert.length > 0) {
                const { error: valError } = await supabase
                    .from('document_values')
                    .insert(valuesToInsert);

                if (valError) throw valError;
            }

            Alert.alert("Sukses", "Kërkesa juaj u dërgua me sukses!", [
                { text: "OK", onPress: () => navigation.goBack() }
            ]);

        } catch (error) {
            console.error('Submission error:', error);
            Alert.alert("Gabim", "Ndodhi një gabim gjatë dërgimit të kërkesës.");
        } finally {
            setSubmitting(false);
        }
    };

    
    const renderDynamicField = (field) => (
        <View key={field.id} style={styles.inputContainer}>
            <Text style={styles.inputLabel}>
                {field.label} {field.required && <Text style={{ color: '#E53935' }}>*</Text>}
            </Text>
            <TextInput
                style={styles.textInput}
                placeholder={`Shkruani ${field.label.toLowerCase()}...`}
                value={formValues[field.id] || ''}
                onChangeText={(text) => handleInputChange(field.id, text)}
                keyboardType={field.field_type === 'number' ? 'numeric' : 'default'}
                autoCapitalize={field.field_type === 'email' ? 'none' : 'sentences'}
            />
        </View>
    );

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Header Section */}
                <View style={styles.header}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="document-text" size={32} color="#fff" />
                    </View>
                    <Text style={styles.title}>{document.name}</Text>
                    <Text style={styles.category}>{document.category}</Text>
                </View>

                {/* Info Cards */}
                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Çmimi</Text>
                        <Text style={styles.statValue}>Falas</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Afati</Text>
                        <Text style={styles.statValue}>24 Orë</Text>
                    </View>
                </View>

                {/* Description */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Përshkrimi</Text>
                    <Text style={styles.description}>
                        {document.description || "Ky dokument lëshohet nga zyra e gjendjes civile."}
                    </Text>
                </View>

                {/* Dynamic Form Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Të dhënat e kërkuara</Text>

                    {loadingFields ? (
                        <ActivityIndicator size="small" color="#0055A4" style={{ marginTop: 20 }} />
                    ) : fields.length === 0 ? (
                        <View style={styles.reqItem}>
                            <Ionicons name="information-circle" size={24} color="#0055A4" />
                            <Text style={styles.reqText}>Nuk kërkohen të dhëna shtesë. Klikoni 'Apliko Tani'.</Text>
                        </View>
                    ) : (
                        fields.map(renderDynamicField)
                    )}
                </View>

            </ScrollView>

            {/* Bottom Action Bar */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.applyButton, submitting && { opacity: 0.7 }]}
                    onPress={handleApply}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Text style={styles.applyButtonText}>Apliko Tani</Text>
                            <Ionicons name="arrow-forward" size={20} color="#fff" style={{ marginLeft: 8 }} />
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContent: {
        paddingBottom: 100,
    },
    header: {
        alignItems: 'center',
        padding: 30,
        backgroundColor: '#F8F9FA',
    },
    iconCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#0055A4',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#0055A4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        textAlign: 'center',
        color: '#1A1A1A',
        marginBottom: 4,
    },
    category: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    statsContainer: {
        flexDirection: 'row',
        padding: 20,
        marginHorizontal: 20,
        marginTop: -20,
        backgroundColor: '#fff',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statLabel: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0055A4',
    },
    divider: {
        width: 1,
        height: '60%',
        backgroundColor: '#E0E0E0',
    },
    section: {
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 16,
        color: '#333',
    },
    description: {
        fontSize: 15,
        color: '#555',
        lineHeight: 24,
    },
    // Styles for Dynamic Inputs
    inputContainer: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#444',
        marginBottom: 8,
    },
    textInput: {
        backgroundColor: '#FAFAFA',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        padding: 14,
        fontSize: 16,
        color: '#333',
    },
    reqItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0F7FF',
        padding: 12,
        borderRadius: 8,
    },
    reqText: {
        marginLeft: 10,
        fontSize: 15,
        color: '#0055A4',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 20,
        paddingBottom: 34,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#F0F2F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    applyButton: {
        flex: 1,
        height: 54,
        backgroundColor: '#0055A4',
        borderRadius: 14,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#0055A4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    applyButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
});