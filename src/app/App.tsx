import React from "react";
import './i18n'
import { View, Text, TextInput, Button, ScrollView, StyleSheet } from "react-native";
import { Header, Hero, Directory, Modal } from "../components"; // Keep your RN-compatible components
import mockData from "../data/mockProviders";
import { filterProviders } from "../utils/search";
import type { Provider, Filters } from "../types";

export default function App() {
    const [results, setResults] = React.useState<Provider[]>(mockData);
    const [authModal, setAuthModal] = React.useState<'login' | 'signup' | null>(null);
    const [user, setUser] = React.useState<string | null>(null);

    return (
        <ScrollView style={styles.container}>
            <Header
                onLogin={() => setAuthModal('login')}
                onSignup={() => setAuthModal('signup')}
                onGuest={() => setUser('guest')}
            />

            <Hero onSearch={(filters: Filters) => {
                const filtered = filterProviders(mockData, filters);
                setResults(filtered);
            }} />

            {authModal && (
                <Modal title={authModal === 'login' ? 'Log in' : 'Sign up'} onClose={() => setAuthModal(null)}>
                    <View style={styles.modalContent}>
                        <TextInput placeholder="Email" style={styles.input} />
                        <TextInput placeholder="Password" secureTextEntry style={styles.input} />
                        <View style={styles.modalButtons}>
                            <Button title="Cancel" onPress={() => setAuthModal(null)} />
                            <Button title="Submit" onPress={() => { setUser('demo'); setAuthModal(null); }} />
                        </View>
                    </View>
                </Modal>
            )}

            {user && <Text style={styles.userText}>Signed in as {user}</Text>}

            <View style={styles.section}>
                <Directory items={results} />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>How it works</Text>
                <View style={styles.howItWorks}>
                    <View style={styles.card}><Text>1. Search providers by specialty, name or condition.</Text></View>
                    <View style={styles.card}><Text>2. Filter by city, state or use your location.</Text></View>
                    <View style={styles.card}><Text>3. View contact info and book an appointment.</Text></View>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F9FAFB", padding: 16 },
    modalContent: { padding: 16 },
    input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, marginBottom: 12 },
    modalButtons: { flexDirection: "row", justifyContent: "space-between" },
    userText: { marginTop: 12, color: "green" },
    section: { marginTop: 24 },
    sectionTitle: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
    howItWorks: { flexDirection: "column", gap: 12 }, // gap works in newer RN versions
    card: { padding: 16, backgroundColor: "white", borderRadius: 8, marginBottom: 12 }
});
