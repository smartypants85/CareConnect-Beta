import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, StatusBar } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useTranslation } from "react-i18next";
import themeFile from "../../theme";

export default function LandingScreen() {
    const { t } = useTranslation();

    const [username, setUsername] = useState<string | null>(null);
    const [insurance, setInsurance] = useState("");
    const [specialty, setSpecialty] = useState("");
    const [location, setLocation] = useState("");

    useEffect(() => {
        const fetchUser = async () => {
            const userData = await AsyncStorage.getItem("user");
            if (userData) {
                const parsed = JSON.parse(userData);
                setUsername(parsed.username);
            }
        };
        fetchUser();
    }, []);

    const handleUseCurrentLocation = async () => {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== "granted") {
                Alert.alert(t("permissionDenied") || "Permission Denied", t("locationPermissionRequired") || "Location permission is required to use current location.");
                return;
            }

            let currentLocation = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = currentLocation.coords;
            setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        } catch (error) {
            console.error(error);
            Alert.alert(t("error") || "Error", t("locationFailed") || "Could not get current location. Try again.");
        }
    };

    const handleSearch = () => {
        console.log("Search clicked:", { insurance, specialty, location });
        Alert.alert(t("search") || "Search", `${t("searchingForProviders") || "Searching for providers in location:"} ${location}`);
    };

    return (
        <View style={styles.container}>
            <View style={{ height: 40 }} />
            <Text style={styles.title}>{username ? t("welcome", { username }) : (t("welcome") || `Welcome${username ? `, ${username}` : ""}!`)}</Text>
            <Text style={styles.subtitle}>
                {t("landingIntro") || "Find healthcare providers who understand you. Enter any fields below to search."}
            </Text>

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

            <TouchableOpacity style={[styles.locationButton, styles.searchButton]} onPress={handleSearch}>
                <Text style={styles.locationButtonText}>{t("search") || "Search"}</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: themeFile.colors.white,
        paddingVertical: 70,
        paddingBottom: 70,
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