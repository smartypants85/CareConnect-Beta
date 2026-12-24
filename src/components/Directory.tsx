import React from 'react'
import { View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native'
import { useTranslation } from 'react-i18next'
import type { Provider } from '../types'
import themeFile from '../theme'

export default function Directory({ items, total }: { items: Provider[]; total: number }) {
    const { t } = useTranslation()
    if (items.length === 0) return <View style={styles.empty}><Text style={styles.meta}>{t('noProvidersFound')}</Text></View>

    return (
        <View style={styles.container}>
            <Text style={styles.count}>{t('resultsShown', { shown: items.length, total })}</Text>
            {items.map((it) => (
                <View key={it.id} style={styles.card}>
                    <Text style={styles.name}>{it.name}</Text>
                    <Text style={styles.meta}>{it.specialty}</Text>
                    {it.facility ? <Text style={styles.meta}>{it.facility}</Text> : null}
                    <Text style={styles.meta}>{it.address}, {it.city}, {it.state} {it.zip}</Text>
                    {it.distanceMiles !== undefined ? <Text style={styles.meta}>{t('milesAway', { miles: it.distanceMiles })}</Text> : null}
                    {it.acceptsMedicare ? <Text style={styles.tag}>{t('acceptsMedicare')}</Text> : null}
                    {it.phone ? (
                        <TouchableOpacity accessibilityRole="link" onPress={() => Linking.openURL(`tel:${it.phone!.replace(/\D/g, '')}`)}>
                            <Text style={styles.phone}>{it.phone}</Text>
                        </TouchableOpacity>
                    ) : null}
                </View>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    empty: { width: '100%', marginTop: 12, padding: 12, backgroundColor: themeFile.colors.card, borderRadius: 8 },
    container: { width: '100%', marginTop: 12 },
    count: { marginBottom: 8, color: themeFile.colors.muted },
    card: { padding: 12, backgroundColor: themeFile.colors.card, borderRadius: 8, marginBottom: 8 },
    name: { fontWeight: '600', fontSize: 16, color: themeFile.colors.primary },
    meta: { color: themeFile.colors.muted, marginTop: 4 },
    tag: { color: themeFile.colors.mid, fontWeight: '600', marginTop: 4 },
    phone: { fontSize: 16, fontWeight: '600', color: themeFile.colors.mid, marginTop: 8 },
})
