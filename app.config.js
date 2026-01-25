export default {
    expo: {
        name: "e-Komuna",
        slug: "e-komuna",
        version: "1.0.0",
        orientation: "portrait",
        icon: "./assets/icon.png",
        userInterfaceStyle: "light",
        splash: {
            image: "./assets/splash-icon.png",
            resizeMode: "contain",
            backgroundColor: "#002B49"
        },
        assetBundlePatterns: ["**/*"],
        ios: {
            supportsTablet: true,
            bundleIdentifier: "com.ekomuna.app"
        },
        android: {
            adaptiveIcon: {
                foregroundImage: "./assets/adaptive-icon.png",
                backgroundColor: "#002B49"
            },
            package: "com.ekomuna.app"
        },
        extra: {
            supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || "https://nyzaruqixduuegcpxixq.supabase.co",
            supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_TW_EEdS2YJ5ytUlwaw0eWA_X6ucOSMp"
        }
    }
};
