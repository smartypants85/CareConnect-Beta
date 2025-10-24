import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform, Modal, Pressable } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { useTranslation } from "react-i18next";
import themeFile from "../../theme";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

type RootStackParamList = {
  Welcome: undefined;
  SignUp: undefined;
  AppTabs: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, "SignUp">;

export default function SignUpPage({ navigation }: Props) {
  const { t, i18n } = useTranslation();

  // dynamic picker sizing to improve iOS wheel layout
  const pickerHeight = Platform.OS === "ios" ? 220 : 120;
  const overlayHeight = 44;
  const overlayTop = Math.round((pickerHeight - overlayHeight) / 2);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState(i18n.language);

  const languages = [
    { label: "English", value: "en" },
    { label: "Español", value: "es" },
    { label: "Русский", value: "ru" },
    { label: "Français", value: "fr" },
    { label: "العربية", value: "ar" },
    { label: "中文", value: "zh" },
  ];

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang);
    i18n.changeLanguage(lang);
  };

  const [pickerVisible, setPickerVisible] = useState(false);

  const openPicker = () => {
    setPickerVisible(true);
  };

  const selectLanguage = async (langValue: string) => {
    handleLanguageChange(langValue);
    try {
      await AsyncStorage.setItem("userLanguage", langValue);
    } catch (e) {
      // ignore storage errors
    }
    setPickerVisible(false);
  };

  // Load saved username to prefill sign-up form.
  React.useEffect(() => {
    (async () => {
      try {
        const userJson = await AsyncStorage.getItem("user");
        if (userJson) {
          const user = JSON.parse(userJson);
          if (user && user.username) setUsername(user.username);
        }
      } catch (err) {
        console.warn("Could not load saved username", err);
      }
    })();
  }, []);

  const handleCreateAccount = async () => {
    if (!username || !password) {
      Alert.alert(t("error"), t("enterUsernamePassword"));
      return;
    }

    try {
      // Save non-sensitive profile in AsyncStorage and password in secure store
      const user = { username, language: selectedLanguage };
      await AsyncStorage.setItem("user", JSON.stringify(user));
      await SecureStore.setItemAsync("userPassword", password);
      await AsyncStorage.setItem("userToken", "loggedIn");

      navigation.reset({
        index: 0,
        routes: [{ name: "AppTabs" }],
      });
    } catch (error) {
      Alert.alert(t("error"), t("signupFailed"));
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("signupTitle") || "Create an account"}</Text>
      <Text style={styles.subtitle}>
        {t("signupIntro") || "Create your account and choose your preferred language to get started."}
      </Text>
      {username ? <Text style={{ color: themeFile.colors.muted, marginBottom: 8 }}>{t('lastSignedIn') || `Last signed in as: ${username}`}</Text> : null}

      {/* Trigger button for custom picker modal */}
      <TouchableOpacity style={[styles.pickerContainer, { height: 56 }]} onPress={openPicker}>
        <Text style={[styles.pickerLabel, { color: themeFile.colors.primary }]}>{languages.find((l) => l.value === selectedLanguage)?.label}</Text>
      </TouchableOpacity>

      <Modal visible={pickerVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerVisible(false)} />
        <View style={styles.modalCenter} pointerEvents="box-none">
          <View style={styles.modalBox}>
            <View style={styles.modalList}>
              {languages.map((lang) => (
                <TouchableOpacity
                  key={lang.value}
                  style={styles.modalListItem}
                  onPress={() => selectLanguage(lang.value)}
                >
                  <Text style={[styles.modalListItemText, lang.value === selectedLanguage ? { color: themeFile.colors.mid, fontWeight: '700' } : {}]}>{lang.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      <TextInput
        placeholder={t("username") || "Username"}
        placeholderTextColor={themeFile.colors.placeholder}
        style={styles.input}
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        placeholder={t("password") || "Password"}
        placeholderTextColor={themeFile.colors.placeholder}
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.createButton} onPress={handleCreateAccount}>
        <Text style={styles.createText}>{t("createAccount") || "Create Account"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>{t("backToLogin") || "Back to Log In"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeFile.colors.primary,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: themeFile.colors.white,
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: themeFile.colors.light,
    marginBottom: 20,
    textAlign: "center",
  },
  picker: {
    width: "80%",
    backgroundColor: themeFile.colors.white,
    marginBottom: 15,
    borderRadius: 8,
  },
  pickerCompact: {
    height: 120,
  },
  pickerContainer: {
    width: "80%",
    backgroundColor: themeFile.colors.white,
    marginBottom: 15,
    borderRadius: 8,
    overflow: 'hidden',
    height: 120,
    position: 'relative',
  },
  pickerLabel: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    fontSize: 16,
    fontWeight: '600'
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)'
  },
  modalCenter: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalBox: {
    width: '84%',
    backgroundColor: themeFile.colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center'
  },
  modalItem: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalItemText: {
    fontSize: 16,
    color: themeFile.colors.text
  },
  modalList: {
    width: '100%',
  },
  modalListItem: {
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center'
  },
  modalListItemText: {
    fontSize: 16,
    color: themeFile.colors.text
  },
  modalButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    padding: 12,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  modalButtonText: {
    color: themeFile.colors.primary,
    fontWeight: '700'
  },
  modalConfirm: {
    backgroundColor: themeFile.colors.mid,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  input: {
    width: "80%",
    padding: 12,
    borderWidth: 1,
    borderColor: themeFile.colors.mid,
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: themeFile.colors.white,
    color: themeFile.colors.text,
  },
  createButton: {
    backgroundColor: themeFile.colors.mid,
    padding: 14,
    borderRadius: 8,
    width: "80%",
    alignItems: "center",
    marginBottom: 10,
  },
  createText: {
    color: themeFile.colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
  backText: {
    color: themeFile.colors.white,
    fontWeight: "600",
    fontSize: 14,
    textDecorationLine: "underline",
  },
});