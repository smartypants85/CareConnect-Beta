import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import themeFile from "../../theme";

type RootStackParamList = {
  Welcome: undefined;
  SignUp: undefined;
  AppTabs: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export default function WelcomeScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation(); // i18n hook
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  useEffect(() => {
    (async () => {
      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        try {
          const userJson = await AsyncStorage.getItem("user");
          if (userJson) {
            const user = JSON.parse(userJson);
            if (user.language) {
              i18n.changeLanguage(user.language);
            }
          }
        } catch (err) {
          console.warn("Failed to read user language on startup", err);
        }

        navigation.reset({
          index: 0,
          routes: [{ name: "AppTabs" }],
        });
      }
    })();
  }, []);

  // Loads last saved username to prefill the login field.
  useEffect(() => {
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

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert(t("error") || "Error", t("enterUsernamePassword") || "Please enter both username and password.");
      return;
    }

    try {
      const userJson = await AsyncStorage.getItem("user");
      if (!userJson) {
        Alert.alert(t("error") || "Error", t("loginFailedNoUser") || "No account found. Please sign up first.");
        return;
      }

      const user = JSON.parse(userJson);
      const storedPassword = await SecureStore.getItemAsync("userPassword");

      if (user.username === username && storedPassword === password) {
        await AsyncStorage.setItem("userToken", "loggedIn");
        if (user.language) {
          i18n.changeLanguage(user.language);
        }
        navigation.reset({ index: 0, routes: [{ name: "AppTabs" }] });
      } else {
        Alert.alert(t("error") || "Error", t("loginFailed") || "Invalid username or password.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert(t("error") || "Error", t("loginFailed") || "Login failed. Try again.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("welcomeTitle") || "Welcome to Care Connect!"}</Text>
      {username ? <Text style={styles.smallHint}>{t('lastSignedIn') || `Last signed in as: ${username}`}</Text> : null}
      <Text style={styles.subtitle}>
        {t("welcomeIntro") || "Find healthcare providers who understand you. Care Connect helps you find equitable, affordable care."}
      </Text>

      <TextInput
        placeholder={t("username") || "Username"}
        placeholderTextColor={themeFile.colors.mid}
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

      <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
        <Text style={styles.loginText}>{t("login") || "Log In"}</Text>
      </TouchableOpacity>

      <View style={styles.signUpContainer}>
        <Text style={styles.signUpTextSmall}>
          {t("signupPrompt") || "Don’t have an account? Sign up today!"}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
          <Text style={styles.signUpTextButton}>{t("signup") || "Sign Up"}</Text>
        </TouchableOpacity>
      </View>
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
    marginBottom: 30,
    textAlign: "center",
  },
  input: {
    width: "80%",
    padding: 12,
    borderWidth: 1,
    borderColor: themeFile.colors.mid,
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: themeFile.colors.white,
    color: themeFile.colors.muted,
  },
  loginButton: {
    backgroundColor: themeFile.colors.mid,
    padding: 14,
    borderRadius: 8,
    width: "80%",
    alignItems: "center",
    marginTop: 10,
  },
  loginText: {
    color: themeFile.colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
  signUpContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  signUpTextSmall: {
    color: themeFile.colors.mid,
    fontSize: 14,
    marginBottom: 6,
  },
  signUpTextButton: {
    color: themeFile.colors.white,
    fontWeight: "600",
    fontSize: 16,
    textDecorationLine: "underline",
  },
  smallHint: {
    color: themeFile.colors.muted,
    marginBottom: 8,
    textAlign: 'center'
  },
});