import { View, TextInput, Button } from 'react-native';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminAnnouncementsScreen() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const publish = async () => {
        await supabase.from('announcements').insert({
            title,
            description,
            color: '#FFD76E',
        });
        setTitle('');
        setDescription('');
    };

    return (
        <View style={{ padding: 20 }}>
            <TextInput placeholder="Titulli" value={title} onChangeText={setTitle} />
            <TextInput placeholder="Përshkrimi" value={description} onChangeText={setDescription} />
            <Button title="Publiko" onPress={publish} />
        </View>
    );
}
