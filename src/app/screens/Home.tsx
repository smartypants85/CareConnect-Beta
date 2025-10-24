import React from 'react';
import { View, TextInput, StyleSheet, ScrollView, Text } from 'react-native';
import themeFile from '../../theme';
import { Button } from 'react-native-paper';
import * as Location from 'expo-location';
import TopNav from '../../components/TopNav';

export default function Home() {
    const [specialty, setSpecialty] = React.useState('');
    const [location, setLocation] = React.useState('');

    const handleUseMyLocation = async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        const loc = await Location.getCurrentPositionAsync({});
        const coords = `${loc.coords.latitude}, ${loc.coords.longitude}`;
        setLocation(coords);
    };

    return (
        <View style={{ flex: 1 }}>
            <TopNav />
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.title}>Compassionate Care, Connected.</Text>
                <Text style={styles.subtitle}>
                    Find healthcare providers who understand you. Search by location, language, insurance, and more.
                </Text>

                <View style={styles.searchContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Search by specialty, name, or condition..."
                        value={specialty}
                        onChangeText={setSpecialty}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your city, state, or zip code"
                        value={location}
                        onChangeText={setLocation}
                    />
                    <Button mode="outlined" onPress={handleUseMyLocation} style={styles.locationBtn}>
                        Use My Location
                    </Button>
                    <Button mode="contained" onPress={() => { }} style={styles.searchBtn}>
                        Search
                    </Button>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: themeFile.colors.white,
        flexGrow: 1,
    },
    title: {
        fontSize: 26,
        fontWeight: '700',
        marginBottom: 10,
        color: themeFile.colors.primary,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: themeFile.colors.muted,
        marginBottom: 30,
        textAlign: 'center',
    },
    searchContainer: {
        marginBottom: 40,
    },
    input: {
        borderColor: themeFile.colors.card,
        borderWidth: 1,
        borderRadius: 8,
        padding: 12,
        marginBottom: 15,
    },
    locationBtn: {
        marginBottom: 10,
    },
    searchBtn: {
        backgroundColor: themeFile.colors.primary,
    },
});