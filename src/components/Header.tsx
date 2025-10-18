import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useTranslation } from 'react-i18next'

type Props = {
    onLogin: () => void
    onSignup: () => void
    onGuest: () => void
}

export default function Header({ onLogin, onSignup, onGuest }: Props) {
    const { t, i18n } = useTranslation()

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Care Connect</Text>

            <View style={styles.right}>
                <View style={styles.langRow}>
                    <TouchableOpacity onPress={() => i18n.changeLanguage('en')} style={styles.langBtn}>
                        <Text style={styles.langText}>EN</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => i18n.changeLanguage('es')} style={styles.langBtn}>
                        <Text style={styles.langText}>ES</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.nav}>
                    <TouchableOpacity onPress={onLogin} style={styles.navBtn}><Text style={styles.navText}>{t('login')}</Text></TouchableOpacity>
                    <TouchableOpacity onPress={onSignup} style={styles.navBtn}><Text style={styles.navText}>{t('signup')}</Text></TouchableOpacity>
                    <TouchableOpacity onPress={onGuest} style={styles.navBtn}><Text style={styles.navText}>{t('guest')}</Text></TouchableOpacity>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    title: { fontSize: 18, fontWeight: '700' },
    right: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    langRow: { flexDirection: 'row', marginRight: 12 },
    langBtn: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, borderWidth: 1, borderColor: '#ddd', marginRight: 6 },
    langText: { fontSize: 12 },
    nav: { flexDirection: 'row', alignItems: 'center' },
    navBtn: { marginLeft: 8, padding: 6 },
    navText: { fontSize: 14, color: '#0066CC' }
})
