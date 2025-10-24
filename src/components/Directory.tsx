import React from 'react'
import { View, Text, ScrollView, StyleSheet } from 'react-native'
import themeFile from '../theme'

export default function Directory({ items }: { items: any[] }) {
    if (!items || items.length === 0) return <View style={styles.empty}><Text>No results found</Text></View>

    return (
        <View style={styles.container}>
            <Text style={styles.count}>{items.length} result{items.length !== 1 ? 's' : ''}</Text>
            <ScrollView>
                {items.map((it, idx) => (
                    <View key={idx} style={styles.card}>
                        <View style={styles.cardRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.name}>{it.name}</Text>
                                <Text style={styles.meta}>{it.specialty} • {it.city}, {it.state}</Text>
                            </View>
                            <View style={{ justifyContent: 'center' }}>
                                <Text style={styles.phone}>{it.phone}</Text>
                            </View>
                        </View>
                    </View>
                ))}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    empty: { marginTop: 12, padding: 12, backgroundColor: themeFile.colors.white, borderRadius: 6 },
    container: { marginTop: 12 },
    count: { marginBottom: 8, color: themeFile.colors.muted },
    card: { padding: 12, backgroundColor: themeFile.colors.white, borderRadius: 8, marginBottom: 8 },
    cardRow: { flexDirection: 'row', alignItems: 'center' },
    name: { fontWeight: '600' },
    meta: { color: themeFile.colors.muted, marginTop: 4 },
    phone: { fontSize: 14 }
})
