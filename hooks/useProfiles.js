import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

// Cache for profiles - shared across hook instances
let profilesCache = {};
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function useProfiles() {
    const [profiles, setProfiles] = useState(profilesCache);
    const [loading, setLoading] = useState(false);

    const fetchAllProfiles = useCallback(async (force = false) => {
        // Return cached data if still valid
        const now = Date.now();
        if (!force && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
            setProfiles(profilesCache);
            return profilesCache;
        }

        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('id, first_name, last_name, role');

            if (error) {
                console.error('Error fetching profiles:', error);
                return profilesCache;
            }

            // Build lookup map
            const profileMap = {};
            data?.forEach(profile => {
                profileMap[profile.id] = profile;
            });

            // Update cache
            profilesCache = profileMap;
            cacheTimestamp = now;
            setProfiles(profileMap);

            return profileMap;
        } catch (err) {
            console.error('Exception fetching profiles:', err);
            return profilesCache;
        } finally {
            setLoading(false);
        }
    }, []);

    // Auto-fetch on mount if cache is empty or stale
    useEffect(() => {
        if (Object.keys(profilesCache).length === 0 ||
            !cacheTimestamp ||
            (Date.now() - cacheTimestamp) > CACHE_DURATION) {
            fetchAllProfiles();
        }
    }, [fetchAllProfiles]);

    // Get display name for a user_id
    const getProfileName = useCallback((userId) => {
        if (!userId) return 'Anonim';

        const profile = profiles[userId];
        if (!profile) return 'Përdoruesi';

        const firstName = profile.first_name || '';
        const lastName = profile.last_name || '';

        if (firstName || lastName) {
            return `${firstName} ${lastName}`.trim();
        }

        return 'Përdoruesi';
    }, [profiles]);

    // Get profile initials for avatar
    const getProfileInitials = useCallback((userId) => {
        if (!userId) return 'A';

        const profile = profiles[userId];
        if (!profile) return 'P';

        const firstName = profile.first_name || '';
        const lastName = profile.last_name || '';

        if (firstName && lastName) {
            return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
        }
        if (firstName) {
            return firstName.charAt(0).toUpperCase();
        }

        return 'P';
    }, [profiles]);

    // Get full profile object
    const getProfile = useCallback((userId) => {
        return profiles[userId] || null;
    }, [profiles]);

    // Force refresh cache
    const refreshProfiles = useCallback(() => {
        return fetchAllProfiles(true);
    }, [fetchAllProfiles]);

    return {
        profiles,
        loading,
        getProfileName,
        getProfileInitials,
        getProfile,
        refreshProfiles
    };
}

// Clear cache (useful for logout)
export function clearProfilesCache() {
    profilesCache = {};
    cacheTimestamp = null;
}
