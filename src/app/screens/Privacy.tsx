import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import themeFile from '../../theme';
import { useTranslation } from 'react-i18next';

export default function PrivacyScreen() {
    const { t } = useTranslation();

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>{t('privacyTitle') || 'Privacy & Data'}</Text>
            <Text style={styles.paragraph}>
                {t('privacyIntro') || 'This app stores a small amount of data locally on your device to provide a better experience.'}
            </Text>

            <Text style={styles.subtitle}>{t('storedKeys') || 'Stored data'}</Text>
            <View style={styles.listItem}>
                <Text style={styles.bold}>user</Text>
                <Text style={styles.paragraph}>{t('storedUser') || 'Non-sensitive profile data (username, language, health notes).'}</Text>
            </View>
            <View style={styles.listItem}>
                <Text style={styles.bold}>userPassword</Text>
                <Text style={styles.paragraph}>{t('storedPassword') || 'Stored securely using platform secure storage (Keychain / Keystore).'}</Text>
            </View>
            <View style={styles.listItem}>
                <Text style={styles.bold}>userToken</Text>
                <Text style={styles.paragraph}>{t('storedToken') || 'Local auth state to keep you logged in.'}</Text>
            </View>
            <View style={styles.listItem}>
                <Text style={styles.bold}>appointments</Text>
                <Text style={styles.paragraph}>{t('storedAppointments') || 'Saved appointment entries for the calendar.'}</Text>
            </View>

            <Text style={styles.paragraph}>
                {t('privacyOutro') || 'You can delete your account from Settings to remove profile and secure data. Notifications are scheduled on-device and do not leave your phone.'}
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        backgroundColor: themeFile.colors.bg,
        minHeight: '100%',
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: themeFile.colors.primary,
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '700',
        color: themeFile.colors.primary,
        marginTop: 8,
        marginBottom: 6,
    },
    paragraph: {
        color: themeFile.colors.text,
        marginBottom: 12,
        lineHeight: 20,
    },
    listItem: {
        marginBottom: 10,
        backgroundColor: themeFile.colors.card,
        padding: 12,
        borderRadius: 8,
    },
    bold: {
        fontWeight: '700',
        color: themeFile.colors.primary,
        marginBottom: 4,
    },
});
