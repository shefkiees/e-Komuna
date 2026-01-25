import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

// Get credentials from app.config.js (supports env variables)
const SUPABASE_URL = Constants.expoConfig?.extra?.supabaseUrl || 'https://nyzaruqixduuegcpxixq.supabase.co';
const SUPABASE_ANON_KEY = Constants.expoConfig?.extra?.supabaseAnonKey || 'sb_publishable_TW_EEdS2YJ5ytUlwaw0eWA_X6ucOSMp';

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
        auth: {
            storage: AsyncStorage,
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false,
        },
    }
);
