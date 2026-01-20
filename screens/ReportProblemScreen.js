import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    Alert,
    ScrollView,
    Image,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

/* ============================
   KATEGORITË
============================ */
const CATEGORIES = [
    { id: 'infrastructure', label: 'Infrastrukturë', icon: 'construct-outline', color: '#3498db' },
    { id: 'trash', label: 'Mbeturina', icon: 'trash-outline', color: '#e74c3c' },
    { id: 'lighting', label: 'Ndriçim', icon: 'bulb-outline', color: '#f1c40f' },
    { id: 'other', label: 'Tjetër', icon: 'apps-outline', color: '#9b59b6' },
];

const CATEGORY_CONFIG = {
    infrastructure: { placeholder: 'P.sh. Rrugë e dëmtuar në qendër' },
    trash: { placeholder: 'P.sh. Mbeturina të pambledhura' },
    lighting: { placeholder: 'P.sh. Llampa nuk punon' },
    other: { placeholder: 'Përshkruani problemin tjetër' },
};


const LOCATIONS = {
    Prishtinë: [
        'Dardani',
        'Ulpianë',
        'Bregu i Diellit',
        'Kodra e Trimave',
        'Emshir',
        'Kalabria',
        'Lakrishtë',
        'Tophane',
        'Velania',
        'Mati 1',
        'Mati 2',
        'Qendra',
        'Hajvali',
        'Bardhosh',
    ],

    Prizren: [
        'Bazhderhane',
        'Ortakoll',
        'Arbanë',
        'Kurillë',
        'Tabakhane',
        'Dardani',
        'Jeta e Re',
    ],

    Pejë: [
        'Kapeshnicë',
        'Dardani',
        'Karagaç',
        'Zatra',
        'Kristal',
        'Qendra',
    ],

    Gjakovë: [
        'Qendra',
        'Mejdan',
        'Koloni',
        'Bec',
        'Orize',
    ],

    Mitrovicë: [
        'Qendra',
        'Boshnjak Mahallë',
        'Ilirida',
        'Shipol',
        'Suhodoll',
        'Bair',
    ],

    Vushtrri: [
        'Qendra',
        'Stanoc',
        'Smrekonicë',
        'Lumadh',
        'Duboc',
    ],

    Ferizaj: [
        'Qendra',
        'Dardani',
        'Varosh',
        'Talishe',
    ],

    Gjilan: [
        'Qendra',
        'Dardani',
        'Arbëria',
        'Lagjja e Zabelit',
    ],

    Podujevë: [
        'Qendra',
        'Bajqinë',
        'Shakovicë',
        'Llapashticë',
    ],
};

export default function ReportProblemScreen({ navigation }) {
    const { user } = useAuth();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('infrastructure');

    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(false);

    const [city, setCity] = useState('');
    const [neighborhood, setNeighborhood] = useState('');
    const [search, setSearch] = useState('');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [step, setStep] = useState('city');

   
    useEffect(() => {
        (async () => {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert(
                    'Leje e nevojshme',
                    'Ju lutem lejoni qasjen në galeri për të ngarkuar foto.'
                );
            }
        })();
    }, []);

    /* ============================
       IMAGE PICK
    ============================ */
    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.7,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const removeImage = () => setImage(null);

    /* ============================
       SUBMIT
    ============================ */
    const handleSubmit = async () => {
        if (!title || !description || !city || !neighborhood) {
            Alert.alert('Gabim', 'Plotësoni të gjitha fushat');
            return;
        }

        setLoading(true);
        let imagePath = null;

        try {
            if (image) {
                const ext = image.uri.split('.').pop();
                const fileName = `${user.id}_${Date.now()}.${ext}`;

                const file = {
                    uri: image.uri,
                    name: fileName,
                    type: `image/${ext}`,
                };

                const { error: uploadError } = await supabase.storage
                    .from('report-images')
                    .upload(fileName, file, {
                        contentType: file.type,
                        upsert: false,
                    });

                if (uploadError) throw uploadError;

                imagePath = fileName;
            }

            const { error } = await supabase.from('reports').insert({
                title,
                description,
                category,
                user_id: user.id,
                image_url: imagePath,
                location: `${city} – ${neighborhood}`,
                status: 'pending',
            });

            if (error) throw error;

            Alert.alert('Sukses', 'Raporti u dërgua me sukses');
            navigation.goBack();
        } catch (error) {
            console.log(error);
            Alert.alert('Gabim', 'Ngarkimi i fotos dështoi');
        } finally {
            setLoading(false);
        }
    };

    const filteredList =
        step === 'city'
            ? Object.keys(LOCATIONS).filter(c =>
                c.toLowerCase().includes(search.toLowerCase())
            )
            : LOCATIONS[city].filter(l =>
                l.toLowerCase().includes(search.toLowerCase())
            );

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#F4F6F9' }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.headerTitle}>Raporto Problem</Text>
                <Text style={styles.headerSubtitle}>
                    Ndihmo qytetin duke raportuar problemet që sheh çdo ditë.
                </Text>

                {/* KATEGORITË */}
                <View style={styles.categoryGrid}>
                    {CATEGORIES.map(c => (
                        <TouchableOpacity
                            key={c.id}
                            style={[
                                styles.categoryCard,
                                category === c.id && styles.categoryCardActive,
                            ]}
                            onPress={() => setCategory(c.id)}
                        >
                            <Ionicons
                                name={c.icon}
                                size={20}
                                color={category === c.id ? '#fff' : c.color}
                            />
                            <Text
                                style={[
                                    styles.categoryText,
                                    category === c.id && { color: '#fff' },
                                ]}
                            >
                                {c.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* FORM */}
                <View style={styles.formCard}>
                    <TextInput
                        style={styles.input}
                        placeholder={CATEGORY_CONFIG[category].placeholder}
                        value={title}
                        onChangeText={setTitle}
                    />

                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Përshkrimi"
                        multiline
                        value={description}
                        onChangeText={setDescription}
                    />

                    {/* LOCATION */}
                    <Text style={styles.inputLabel}>Lokacioni</Text>
                    <TouchableOpacity
                        style={styles.locationSelector}
                        onPress={() => {
                            setDropdownOpen(true);
                            setSearch('');
                        }}
                    >
                        <Ionicons name="location-outline" size={20} color="#002B49" />
                        <Text style={styles.locationText}>
                            {city && neighborhood
                                ? `${city} – ${neighborhood}`
                                : 'Zgjidh qytetin dhe lagjen'}
                        </Text>
                        <Ionicons name="chevron-down" size={20} color="#002B49" />
                    </TouchableOpacity>

                    {dropdownOpen && (
                        <View style={styles.dropdown}>
                            <TextInput
                                style={styles.searchInput}
                                placeholder={step === 'city' ? 'Kërko qytetin' : 'Kërko lagjen'}
                                value={search}
                                onChangeText={setSearch}
                            />

                            {filteredList.map(item => (
                                <TouchableOpacity
                                    key={item}
                                    style={styles.dropdownItem}
                                    onPress={() => {
                                        if (step === 'city') {
                                            setCity(item);
                                            setNeighborhood('');
                                            setStep('neighborhood');
                                            setSearch('');
                                        } else {
                                            setNeighborhood(item);
                                            setDropdownOpen(false);
                                            setStep('city');
                                        }
                                    }}
                                >
                                    <Text>{item}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {/* IMAGE */}
                    {image ? (
                        <View style={styles.imageWrapper}>
                            <Image source={{ uri: image.uri }} style={styles.image} />
                            <TouchableOpacity style={styles.removeBtn} onPress={removeImage}>
                                <Ionicons name="close" size={18} color="#fff" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity style={styles.uploadPlaceholder} onPress={pickImage}>
                            <Ionicons name="camera" size={26} color="#002B49" />
                            <Text style={{ marginTop: 6, fontWeight: '600' }}>
                                Ngarko foto
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                <TouchableOpacity
                    style={styles.submitBtn}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <Text style={styles.submitText}>DËRGO RAPORTIN</Text>
                            <MaterialIcons name="arrow-forward" color="#fff" size={20} />
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

/* ============================
   STYLES
============================ */
const styles = StyleSheet.create({
    container: { padding: 20, paddingTop: 40 },
    headerTitle: { fontSize: 28, fontWeight: '800', color: '#002B49' },
    headerSubtitle: { fontSize: 15, color: '#5F6C7B', marginTop: 6, marginBottom: 20 },

    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    categoryCard: {
        width: '48%',
        padding: 12,
        borderRadius: 16,
        backgroundColor: '#fff',
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    categoryCardActive: { backgroundColor: '#002B49' },
    categoryText: { fontWeight: '600' },

    formCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginTop: 20 },
    inputLabel: { fontWeight: '600', marginBottom: 6 },
    input: {
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E1E4E8',
        marginBottom: 16,
    },
    textArea: { height: 120 },

    locationSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        padding: 14,
        borderWidth: 1.5,
        borderRadius: 12,
        borderColor: '#E1E4E8',
        marginBottom: 10,
    },

    dropdown: {
        backgroundColor: '#fff',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E1E4E8',
        marginBottom: 20,
    },
    searchInput: { padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
    dropdownItem: { padding: 14, borderBottomWidth: 1, borderColor: '#f0f0f0' },

    uploadPlaceholder: {
        height: 140,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
    },

    imageWrapper: { marginTop: 20 },
    image: { height: 200, borderRadius: 16 },
    removeBtn: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#E74C3C',
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },

    submitBtn: {
        backgroundColor: '#002B49',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 25,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 10,
    },
    submitText: { color: '#fff', fontWeight: '700', fontSize: 18 },
});
