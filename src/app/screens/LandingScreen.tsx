import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useTranslation } from "react-i18next";
import themeFile from "../../theme";
import { api, errorKey, ProviderResults } from "../../api/client";
import { saveUser } from "../../api/session";
import Directory from "../../components/Directory";
import { showAlert } from "../../utils/alert";
import { navigationRef } from "../navigation";
import { MATCH_SEEN_KEY } from "./ClinicMatch";

export default function LandingScreen() {
    const { t } = useTranslation();

    const [username, setUsername] = useState<string | null>(null);
    const [insurance, setInsurance] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [location, setLocation] = useState("");
    const [results, setResults] = useState<ProviderResults | null>(null);
    const [searched, setSearched] = useState({ specialty: "", location: "", insurance: "" });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            const userData = await AsyncStorage.getItem("user");
            if (userData) {
                const parsed = JSON.parse(userData);
                setUsername(parsed.username);
            }
            try {
                // Also confirms the session is still valid; an expired one returns to Welcome.
                const user = await api.getMe();
                await saveUser(user);
                setUsername(user.username);
            } catch (err) {
                console.warn("Could not refresh the profile", err);
            }
        };
        fetchUser();
    }, []);

    // Ask the four questions the first time someone reaches the home screen.
    useEffect(() => {
        AsyncStorage.getItem(MATCH_SEEN_KEY).then((seen) => {
            if (!seen && navigationRef.isReady()) navigationRef.navigate("ClinicMatch");
        });
    }, []);

    const handleUseCurrentLocation = async () => {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                showAlert(t("permissionDenied") || "Permission Denied", t("locationPermissionRequired") || "Location permission is required to use current location.");
                return;
            }

            let currentLocation = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = currentLocation.coords;
            setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        } catch (error) {
            console.error(error);
            showAlert(t("error") || "Error", t("locationFailed") || "Could not get current location. Try again.");
        }
    };

    const runSearch = async (filters: typeof searched, page: number) => {
        setLoading(true);
        try {
            const next = await api.searchProviders(filters, page);
            setResults((prev) => (page > 1 && prev ? { ...next, providers: [...prev.providers, ...next.providers] } : next));
            setSearched(filters);
        } catch (err) {
            showAlert(t("error"), t(errorKey(err, "searchFailed")));
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => runSearch({ specialty, location, insurance }, 1);

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <View style={{ height: 40 }} />
            <Text style={styles.title}>{username ? t("welcome", { username }) : t("welcomeTitle")}</Text>
            <Text style={styles.subtitle}>
                {t("landingIntro") || "Find healthcare providers who understand you. Enter any fields below to search."}
            </Text>

            <TouchableOpacity style={styles.locationButton} onPress={() => navigationRef.navigate("ClinicMatch")}>
                <Text style={styles.locationButtonText}>{t("matchStart")}</Text>
            </TouchableOpacity>

            <TextInput
                style={styles.input}
                placeholder={t("insurance") || "Insurance"}
                placeholderTextColor={themeFile.colors.placeholder}
                value={insurance}
                onChangeText={setInsurance}
            />
            <TextInput
                style={styles.input}
                placeholder={t("specialty") || "Specialty"}
                placeholderTextColor={themeFile.colors.placeholder}
                value={specialty}
                onChangeText={setSpecialty}
            />
            <TextInput
                style={styles.input}
                placeholder={t("enterLocation") || "Enter location"}
                placeholderTextColor={themeFile.colors.placeholder}
                value={location}
                onChangeText={setLocation}
            />

            <TouchableOpacity style={styles.locationButton} onPress={handleUseCurrentLocation}>
                <Text style={styles.locationButtonText}>{t("useCurrentLocation") || "Use Current Location"}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.locationButton, styles.searchButton]} onPress={handleSearch} disabled={loading}>
                <Text style={styles.locationButtonText}>{t("search") || "Search"}</Text>
            </TouchableOpacity>

            {results && !results.insuranceVerified ? <Text style={styles.notice}>{t("insuranceNotVerified", { insurance: searched.insurance })}</Text> : null}
            {results ? <Directory items={results.providers} total={results.total} /> : null}
            {loading ? <ActivityIndicator color={themeFile.colors.mid} style={{ marginVertical: 12 }} /> : null}
            {results && !loading && results.providers.length < results.total ? (
                <TouchableOpacity style={styles.locationButton} onPress={() => runSearch(searched, results.page + 1)}>
                    <Text style={styles.locationButtonText}>{t("showMore")}</Text>
                </TouchableOpacity>
            ) : null}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: themeFile.colors.white,
    },
    notice: {
        width: "100%",
        color: themeFile.colors.text,
        marginTop: 4,
    },
    container: {
        paddingTop: 70,
        paddingBottom: 110,
        paddingHorizontal: 20,
        alignItems: "center",
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        color: themeFile.colors.primary,
        marginBottom: 8,
        textAlign: "center"
    },
    subtitle: {
        fontSize: 16,
        color: themeFile.colors.muted,
        marginBottom: 20,
        textAlign: "center"
    },
    input: {
        width: "100%",
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: themeFile.colors.mid,
        backgroundColor: themeFile.colors.white,
        color: themeFile.colors.text,
        marginBottom: 12,
    },
    locationButton: {
        width: "100%",
        padding: 16,
        borderRadius: 8,
        backgroundColor: themeFile.colors.primary,
        alignItems: "center",
        marginBottom: 15,
    },
    searchButton: {
        backgroundColor: themeFile.colors.mid,
    },
    locationButtonText: {
        color: themeFile.colors.white,
        fontWeight: "700",
        fontSize: 16,
    },
});