import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { useTranslation } from "react-i18next";
import themeFile from "../../theme";

interface SettingsScreenProps {
  navigation: any;
}

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { t, i18n } = useTranslation();



  const [openSection, setOpenSection] = useState<string | null>(null);
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [healthData, setHealthData] = useState<string>("");
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(true);
  const [language, setLanguage] = useState<string>(i18n.language || "en");

  // language dropdown uses default rendering (no programmatic scroll)

  React.useEffect(() => {
    (async () => {
      try {
        const userJson = await AsyncStorage.getItem("user");
        if (userJson) {
          const user = JSON.parse(userJson);
          setUsername(user.username || "");
          // load password from secure store
          const stored = await SecureStore.getItemAsync("userPassword");
          setPassword(stored || "");
          setHealthData(user.healthData || "");
          if (user.language) {
            setLanguage(user.language);
            i18n.changeLanguage(user.language);
          }
        }
      } catch (error) {
        console.error("Failed to load user", error);
      }
    })();
  }, []);

  const toggleDropdown = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  const handleSaveProfile = async () => {
    try {
      const existing = await AsyncStorage.getItem("user");
      const user = existing ? JSON.parse(existing) : {};
      user.username = username;
      user.healthData = healthData;
      user.language = language;
      // save only non-sensitive profile data in AsyncStorage
      await AsyncStorage.setItem("user", JSON.stringify(user));
      // save password securely
      if (password) await SecureStore.setItemAsync("userPassword", password);
      Alert.alert(t("savedTitle") || "✅ Saved", t("savedBody") || "Your profile information was saved successfully!");
    } catch (error) {
      Alert.alert(t("errorTitle") || "Error", t("saveProfileFailed") || "Failed to save profile data.");
    }
  };

  const handleLanguageChange = (selectedLang: string) => {
    setLanguage(selectedLang);
    i18n.changeLanguage(selectedLang);
    (async () => {
      try {
        const existing = await AsyncStorage.getItem("user");
        const user = existing ? JSON.parse(existing) : {};
        user.language = selectedLang;
        await AsyncStorage.setItem("user", JSON.stringify(user));
        await AsyncStorage.setItem("userLanguage", selectedLang);
      } catch (err) {
        console.error("Failed to save language", err);
      }
    })();

    Alert.alert(t("languageChangedTitle") || "🌐 Language Changed", t("languageChangedBody", { language: selectedLang }) || `App language set to ${selectedLang}`);
  };

  const handleSignOut = async () => {
    Alert.alert(t("signOutTitle") || "Sign Out", t("signOutBody") || "Are you sure you want to sign out?", [
      { text: t("cancel") || "Cancel", style: "cancel" },
      {
        text: t("signOut") || "Sign Out",
        onPress: async () => {
          try {
            // Remove only the auth token on sign-out so the saved username stays.
            await AsyncStorage.removeItem("userToken");
            navigation.replace("Welcome");
          } catch (error) {
            Alert.alert(t("errorTitle") || "Error", t("signOutFailed") || "Could not sign out. Please try again.");
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{t("settings") || "Settings"}</Text>

      <TouchableOpacity style={[styles.option, { marginBottom: 16 }]} onPress={() => navigation.navigate('Privacy')}>
        <Text style={styles.optionText}>{t('privacy') || 'Privacy & Data'}</Text>
      </TouchableOpacity>

      {/* Profile Section */}
      <TouchableOpacity style={styles.option} onPress={() => toggleDropdown("profile")}>
        <Text style={styles.optionText}>👤 {t("profile") || "Profile"}</Text>
      </TouchableOpacity>
      {openSection === "profile" && (
        <View style={styles.dropdown}>
          <Text style={styles.label}>{t("changeUsername") || "Change Username"}</Text>
          <TextInput
            style={styles.input}
            placeholder={t("enterNewUsername") || "Enter new username"}
            value={username}
            onChangeText={setUsername}
          />

          <Text style={styles.label}>{t("changePassword") || "Change Password"}</Text>
          <TextInput
            style={styles.input}
            placeholder={t("enterNewPassword") || "Enter new password"}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Text style={styles.label}>{t("healthData") || "Health Data"}</Text>
          <TextInput
            style={[styles.input, { height: 80, textAlignVertical: "top" }]}
            placeholder={t("enterHealthNotes") || "Enter allergies, conditions, or notes..."}
            placeholderTextColor={themeFile.colors.placeholder}
            multiline
            value={healthData}
            onChangeText={setHealthData}
          />

          <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
            <Text style={styles.saveText}>{t("saveProfile") || "Save Profile"}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Notifications Section */}
      <TouchableOpacity style={styles.option} onPress={() => toggleDropdown("notifications")}>
        <Text style={styles.optionText}>🔔 {t("notifications") || "Notifications"}</Text>
      </TouchableOpacity>
      {openSection === "notifications" && (
        <View style={styles.dropdown}>
          <View style={styles.row}>
            <Text style={styles.dropdownText}>{t("enableNotifications") || "Enable Notifications"}</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: themeFile.colors.muted, true: themeFile.colors.mid }}
              thumbColor={notificationsEnabled ? themeFile.colors.white : themeFile.colors.card}
            />
          </View>
        </View>
      )}

      {/* Privacy Section*/}
      <TouchableOpacity style={styles.option} onPress={() => toggleDropdown("privacy")}>
        <Text style={styles.optionText}>🔒 {t("privacy") || "Privacy"}</Text>
      </TouchableOpacity>
      {openSection === "privacy" && (
        <View style={styles.dropdown}>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(t("deleteAccount") || "Delete Account", t("signOutBody") || "Are you sure you want to sign out?", [
                { text: t("cancel") || "Cancel", style: "cancel" },
                {
                  text: t("deleteAccount") || "Delete Account",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      await AsyncStorage.multiRemove(["user", "userToken", "userLanguage"]);
                      await SecureStore.deleteItemAsync("userPassword");
                      navigation.reset({ index: 0, routes: [{ name: "SignUp" }] });
                    } catch (err) {
                      Alert.alert(t("errorTitle") || "Error", t("error") || "Error deleting account.");
                    }
                  },
                },
              ]);
            }}
          >
            <Text style={[styles.dropdownText, { color: themeFile.colors.danger }]}>{t("deleteAccount") || "Delete Account"}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Language Section */}
      <TouchableOpacity style={styles.option} onPress={() => toggleDropdown("language")}>
        <Text style={styles.optionText}>🌐 {t("changeLanguage") || "Change Language"}</Text>
      </TouchableOpacity>
      {openSection === "language" && (
        <View style={styles.dropdown}>
          {["en", "es", "fr", "ru", "ar", "zh"].map((langCode) => {
            const langName = t(`languageNames.${langCode}`) || langCode;
            return (
              <TouchableOpacity
                key={langCode}
                style={[styles.languageOption, language === langCode && styles.selectedLanguage]}
                onPress={() => handleLanguageChange(langCode)}
              >
                <Text style={[styles.languageText, language === langCode && styles.selectedLanguageText]}>
                  {langName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Sign Out Button */}
      <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
        <Text style={styles.signOutText}>{t("signOut") || "Sign Out"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeFile.colors.bg,
    paddingVertical: 70,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 20,
    color: themeFile.colors.primary,
    textAlign: "center",
  },
  option: {
    backgroundColor: themeFile.colors.primary,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  optionText: {
    color: themeFile.colors.white,
    fontWeight: "600",
    fontSize: 16,
  },
  dropdown: {
    backgroundColor: themeFile.colors.card,
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
  },
  label: {
    color: themeFile.colors.primary,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    backgroundColor: themeFile.colors.white,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: themeFile.colors.mid,
    color: themeFile.colors.text,
  },
  saveButton: {
    backgroundColor: themeFile.colors.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  saveText: {
    color: themeFile.colors.white,
    fontWeight: "700",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownText: {
    color: themeFile.colors.primary,
    fontSize: 16,
    marginVertical: 6,
  },
  languageOption: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  selectedLanguage: {
    backgroundColor: themeFile.colors.card,
  },
  languageText: {
    color: themeFile.colors.primary,
    textAlign: "center",
    fontSize: 16,
  },
  selectedLanguageText: {
    fontWeight: "700",
  },
  signOutButton: {
    marginTop: 30,
    backgroundColor: themeFile.colors.mid,
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
  },
  signOutText: {
    color: themeFile.colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
});