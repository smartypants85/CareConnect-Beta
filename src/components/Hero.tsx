import React, { useState } from 'react'
import { View, Text, TextInput, Button, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native'
import * as Location from 'expo-location'
import { useTranslation } from 'react-i18next'
import type { Filters } from '../types'

type Props = {
    onSearch: (filters: Filters) => void
}

export default function Hero({ onSearch }: Props) {
    const { t } = useTranslation()
    const [query, setQuery] = useState('')
    const [location, setLocation] = useState('')
    const [customConditions, setCustomConditions] = useState<string[]>([])
    const [condInput, setCondInput] = useState('')

    return (
        <View style={styles.container}>
            <View style={styles.left}>
                <Text style={styles.title}>{t('welcome')}</Text>
                <Text style={styles.lead}>{t('intro')}</Text>

                <TextInput value={query} onChangeText={setQuery} placeholder={t('searchPlaceholder') as string} style={styles.input} />

                <View style={styles.row}>
                    <TextInput value={location} onChangeText={setLocation} placeholder={t('locationPlaceholder') as string} style={[styles.input, { flex: 1 }]} />
                    <View style={styles.rowButtons}>
                        <Button title={t('useLocation') as string} onPress={async () => {
                            try {
                                const { status } = await Location.requestForegroundPermissionsAsync()
                                if (status !== 'granted') {
                                    Alert.alert('Permission required', 'Location permission is needed to use this feature.')
                                    return
                                }
                                const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest })
                                setLocation(`${pos.coords.latitude},${pos.coords.longitude}`)
                            } catch (e) {
                                console.warn('Location error', e)
                                Alert.alert('Error', 'Unable to get location')
                            }
                        }} />
                        <View style={{ width: 8 }} />
                        <Button title={t('search') as string} onPress={() => onSearch({ query, location, customConditions })} />
                    </View>
                </View>

                <View style={{ marginTop: 8 }}>
                    <View style={styles.condRow}>
                        <TextInput value={condInput} onChangeText={setCondInput} placeholder="Add condition (e.g. diabetes)" style={[styles.input, { flex: 1 }]} />
                        <TouchableOpacity onPress={() => {
                            const v = condInput.trim()
                            if (v) { setCustomConditions(prev => Array.from(new Set([...prev, v]))); setCondInput('') }
                        }} style={styles.addBtn}><Text>Add</Text></TouchableOpacity>
                    </View>

                    <View style={styles.chips}>
                        {customConditions.map((c, i) => (
                            <View key={i} style={styles.chip}>
                                <Text>{c}</Text>
                                <TouchableOpacity onPress={() => setCustomConditions(prev => prev.filter(x => x !== c))} style={styles.chipX}><Text>✕</Text></TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>
            </View>

            <View style={styles.right}>
                <Image source={{ uri: 'https://images.unsplash.com/photo-1587502536263-3f3b8a6b6d0f?auto=format&fit=crop&w=800&q=60' }} style={styles.image} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flexDirection: 'row', padding: 16, backgroundColor: '#f6fff7', borderRadius: 10, alignItems: 'flex-start' },
    left: { flex: 1 },
    right: { width: 120, marginLeft: 12 },
    title: { fontSize: 22, fontWeight: '700' },
    lead: { marginTop: 6, color: '#374151' },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 8, marginTop: 10 },
    row: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
    rowButtons: { flexDirection: 'row', marginLeft: 8 },
    condRow: { flexDirection: 'row', alignItems: 'center' },
    addBtn: { padding: 10, marginLeft: 8, borderRadius: 6, borderWidth: 1, borderColor: '#ddd' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
    chip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6, backgroundColor: '#eee', borderRadius: 16, marginRight: 8, marginTop: 6 },
    chipX: { marginLeft: 6 },
    image: { width: 120, height: 90, borderRadius: 8 }
})
