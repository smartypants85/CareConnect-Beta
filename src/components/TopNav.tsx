import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import themeFile from "../theme";

type TopNavProps = {
  onLoginPress?: () => void;
  onSignUpPress?: () => void;
  onLanguagePress?: () => void;
};

export default function TopNav({ onLoginPress, onSignUpPress, onLanguagePress }: TopNavProps) {
  return (
    <View style={styles.container}>
      {/* Left: App Title */}
      <Text style={styles.title}>CareConnect</Text>

      {/* Right: Buttons */}
      <View style={styles.rightContainer}>
        <TouchableOpacity style={styles.button} onPress={onLoginPress ?? (() => console.log("Login pressed"))}>
          <Text style={styles.buttonText}>Log In</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.signUpButton]} onPress={onSignUpPress ?? (() => console.log("Sign Up pressed"))}>
          <Text style={[styles.buttonText, styles.signUpText]}>Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.languageButton} onPress={onLanguagePress ?? (() => console.log("Language pressed"))}>
          <MaterialIcons name="language" size={24} color={themeFile.colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: themeFile.colors.white,
    elevation: 4,
    shadowColor: "rgba(0,0,0,0.08)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  title: { fontSize: 20, fontWeight: "700", color: themeFile.colors.primary },
  rightContainer: { flexDirection: "row", alignItems: "center" },
  button: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: themeFile.colors.mid,
    marginLeft: 8,
  },
  buttonText: { color: themeFile.colors.mid, fontWeight: "600" },
  signUpButton: { backgroundColor: themeFile.colors.mid },
  signUpText: { color: themeFile.colors.white },
  languageButton: {
    padding: 8,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: themeFile.colors.card,
  },
});