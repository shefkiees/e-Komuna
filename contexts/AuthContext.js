import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [role, setRole] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchProfile = async (userId) => {
        const { data, error } = await supabase
            .from('profiles')
            .select('first_name, last_name, role')
            .eq('id', userId)
            .single();

        if (!error && data) {
            setProfile(data);
            setRole(data.role || 'user');
        } else {
            setProfile(null);
            setRole('user');
        }
    };

    useEffect(() => {
        const init = async () => {
            const { data } = await supabase.auth.getSession();
            const sessionUser = data?.session?.user ?? null;

            setUser(sessionUser);

            if (sessionUser) {
                await fetchProfile(sessionUser.id);
            }

            setLoading(false);
        };

        init();

        const { data: listener } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                const sessionUser = session?.user ?? null;
                setUser(sessionUser);

                if (sessionUser) {
                    await fetchProfile(sessionUser.id);
                } else {
                    setProfile(null);
                    setRole(null);
                }
            }
        );

        return () => listener.subscription.unsubscribe();
    }, []);

    const signup = async (email, password) => {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
    };

    const login = async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;
    };

    const logout = async () => {
        await supabase.auth.signOut();
    };

    // ✅ KJO MUNGONTE – RESET PASSWORD
    const resetPassword = async (email) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                role,
                profile,
                loading,
                signup,
                login,
                logout,
                resetPassword, 
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
