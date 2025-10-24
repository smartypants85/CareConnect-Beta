import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Button } from "react-native-paper";
import * as Location from "expo-location";
import type { Filters } from "../types";
import themeFile from "../theme";

type Props = {
  onSearch: (filters: Filters) => void;
};

export const Hero: React.FC<Props> = ({ onSearch }) => {
  const [specialty, setSpecialty] = React.useState("");
  const [location, setLocation] = React.useState("");

  const handleUseLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;

    const loc = await Location.getCurrentPositionAsync({});
    setLocation(`${loc.coords.latitude}, ${loc.coords.longitude}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Compassionate Care, Connected.</Text>
      <Text style={styles.subtitle}>
        Find healthcare providers who understand you. Search by location,
        language, insurance, and more.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Search by specialty, name, or condition..."
        placeholderTextColor={themeFile.colors.placeholder}
        value={specialty}
        onChangeText={setSpecialty}
      />

      <TextInput
        style={styles.input}
        placeholder="Enter your city, state, or zip code"
        placeholderTextColor={themeFile.colors.placeholder}
        value={location}
        onChangeText={setLocation}
      />

      {/* Use My Location */}
      <TouchableOpacity style={styles.locationBtn} onPress={handleUseLocation}>
        <Text style={styles.locationText}>Use My Location</Text>
      </TouchableOpacity>

      {/* Search Button */}
      <Button
        mode="contained"
        onPress={() => onSearch({ query: specialty, location })}
        style={styles.searchBtn}
      >
        Search
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    textAlign: "left",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: themeFile.colors.muted,
    marginBottom: 20,
    lineHeight: 20,
  },
  input: {
    backgroundColor: themeFile.colors.bg,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: themeFile.colors.card,
  },
  locationBtn: {
    borderWidth: 1,
    borderColor: themeFile.colors.card,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  locationText: {
    fontSize: 15,
    fontWeight: "500",
    color: themeFile.colors.text,
  },
  searchBtn: {
    backgroundColor: themeFile.colors.accent,
    borderRadius: 12,
    paddingVertical: 8,
  },
});