import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    useRef,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

// =====================
// OTP HELPERS
// =====================
const generateOtpCode = () =>
    Math.floor(100000 + Math.random() * 900000).toString();

const storeOtp = async (email, code, type) => {
    const otpData = {
        code,
        type,
        email: email.toLowerCase(),
        expiresAt: Date.now() + 10 * 60 * 1000, // 10 min
    };

    await AsyncStorage.setItem(
        `otp_${type}_${email.toLowerCase()}`,
        JSON.stringify(otpData)
    );
};

const getStoredOtp = async (email, type) => {
    const key = `otp_${type}_${email.toLowerCase()}`;
    const data = await AsyncStorage.getItem(key);
    if (!data) return null;

    const otpData = JSON.parse(data);
    if (Date.now() > otpData.expiresAt) {
        await AsyncStorage.removeItem(key);
        return null;
    }

    return otpData;
};

const clearStoredOtp = async (email, type) => {
    const key = `otp_${type}_${email.toLowerCase()}`;
    await AsyncStorage.removeItem(key);
};

// =====================
// PROVIDER
// =====================
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [appReady, setAppReady] = useState(false);
    const [pendingSignup, setPendingSignup] = useState(null);

    const profileFetchedRef = useRef(false);

    // =====================
    // FETCH PROFILE (VETËM 1 HERË)
    // =====================
    const fetchProfileOnce = async (userId) => {
        if (profileFetchedRef.current) return;
        profileFetchedRef.current = true;

        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('first_name, last_name, role')
                .eq('id', userId)
                .single();

            if (error) {
                setRole('user');
                setProfile(null);
                return;
            }

            setProfile(data);
            setRole(data?.role || 'user');
        } catch {
            setRole('user');
            setProfile(null);
        }
    };

    // =====================
    // INIT AUTH
    // =====================
    useEffect(() => {
        let isMounted = true;

        const init = async () => {
            try {
                const { data } = await supabase.auth.getSession();
                if (!isMounted) return;

                const sessionUser = data?.session?.user ?? null;
                setUser(sessionUser);

                if (sessionUser) {
                    await fetchProfileOnce(sessionUser.id);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                    setAppReady(true);
                }
            }
        };

        const { data: listener } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                if (!isMounted) return;

                const sessionUser = session?.user ?? null;

                if (sessionUser) {
                    setLoading(true);
                    await fetchProfileOnce(sessionUser.id);
                    setUser(sessionUser);
                    setLoading(false);
                } else {
                    profileFetchedRef.current = false;
                    setUser(null);
                    setProfile(null);
                    setRole(null);
                }
            }
        );

        init();

        return () => {
            isMounted = false;
            listener.subscription.unsubscribe();
        };
    }, []);

    // =====================
    // AUTH METHODS
    // =====================
    const login = async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;
    };

    const logout = async () => {
        profileFetchedRef.current = false;
        setUser(null);
        setProfile(null);
        setRole(null);
        setPendingSignup(null);
        await supabase.auth.signOut();
    };

    // =====================
    // SIGNUP + OTP
    // =====================
    const sendSignupOtp = async (email, password) => {
        const normalizedEmail = email.toLowerCase().trim();
        const code = generateOtpCode();

        await storeOtp(normalizedEmail, code, 'signup');
        setPendingSignup({ email: normalizedEmail, password });

        return { success: true };
    };

    const verifySignupOtp = async (email, code) => {
        const normalizedEmail = email.toLowerCase().trim();
        const storedOtp = await getStoredOtp(normalizedEmail, 'signup');

        if (!storedOtp || storedOtp.code !== code) {
            throw new Error('Kodi i gabuar ose ka skaduar');
        }

        const { error } = await supabase.auth.signUp({
            email: pendingSignup.email,
            password: pendingSignup.password,
        });
        if (error) throw error;

        await clearStoredOtp(normalizedEmail, 'signup');
        setPendingSignup(null);

        return { success: true };
    };

    // =====================
    // PASSWORD RESET + OTP
    // =====================
    const sendPasswordResetOtp = async (email) => {
        const normalizedEmail = email.toLowerCase().trim();
        const code = generateOtpCode();

        await storeOtp(normalizedEmail, code, 'recovery');
        return { success: true };
    };

    const verifyPasswordResetOtp = async (email, code) => {
        const normalizedEmail = email.toLowerCase().trim();
        const storedOtp = await getStoredOtp(normalizedEmail, 'recovery');

        if (!storedOtp || storedOtp.code !== code) {
            throw new Error('Kodi i gabuar ose ka skaduar');
        }

        await clearStoredOtp(normalizedEmail, 'recovery');
        return { success: true };
    };

    // =====================
    // RESEND OTP
    // =====================
    const resendOtp = async (email, type) => {
        const normalizedEmail = email.toLowerCase().trim();
        const code = generateOtpCode();

        await storeOtp(normalizedEmail, code, type);
        return { success: true };
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role,
                profile,
                loading,
                appReady,

                login,
                logout,

                sendSignupOtp,
                verifySignupOtp,

                sendPasswordResetOtp,
                verifyPasswordResetOtp,
                resendOtp,

                pendingSignup,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
