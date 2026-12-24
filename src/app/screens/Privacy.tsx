import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import themeFile from '../../theme';
import { useTranslation } from 'react-i18next';

export default function PrivacyScreen() {
    const { t } = useTranslation();

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.title}>{t('privacyTitle')}</Text>
            <Text style={styles.paragraph}>
                {t('privacyIntro')}
            </Text>

            <Text style={styles.subtitle}>{t('storedKeys')}</Text>
            <View style={styles.listItem}>
                <Text style={styles.bold}>user</Text>
                <Text style={styles.paragraph}>{t('storedUser')}</Text>
            </View>
            <View style={styles.listItem}>
                <Text style={styles.bold}>userToken</Text>
                <Text style={styles.paragraph}>{t('storedToken')}</Text>
            </View>
            <View style={styles.listItem}>
                <Text style={styles.bold}>appointmentsCache</Text>
                <Text style={styles.paragraph}>{t('storedAppointments')}</Text>
            </View>

            <Text style={styles.paragraph}>
                {t('privacyOutro')}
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
