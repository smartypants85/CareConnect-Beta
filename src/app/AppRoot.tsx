import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { setUnauthorizedHandler } from "../api/client";
import { clearPrivateData, signOut } from "../api/session";
import { showAlert } from "../utils/alert";
import { navigationRef, resetTo, RootStackParamList } from "./navigation";
import {
  NavigationContainer,
  DefaultTheme as NavDefaultTheme,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";
import { I18nextProvider, useTranslation } from "react-i18next";
import i18n from "./i18n";
import themeFile from "../theme";
import { FeedbackProvider } from "../feedback/FeedbackProvider";

// Screens
import WelcomeScreen from "./screens/Welcome";
import SignUpScreen from "./screens/SignupPage";
import LandingScreen from "./screens/LandingScreen";
import PrivacyScreen from "./screens/Privacy";
import ResourcesScreen from "./screens/Resources";
import AppointmentsScreen from "./screens/Appointments";
import SettingsScreen from "./screens/Settings";

// Stack & Tab types
type SettingsScreenProps = {
  navigation: any;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();
const AnyTab: any = Tab;
const AnyStack: any = Stack;

// Navigation theme
const navTheme = {
  ...NavDefaultTheme,
  colors: {
    ...NavDefaultTheme.colors,
    background: themeFile.colors.primary,
    card: themeFile.colors.primary,
    text: themeFile.colors.white,
  },
};

// Sign Out function
const handleSignOut = async () => {
  try {
    await signOut();
    resetTo("Welcome");
  } catch (error) {
    console.error("Error signing out:", error);
  }
};

// Wrapper for Settings to include Sign Out button
function SettingsScreenWrapper({ navigation }: SettingsScreenProps) {
  const { t } = useTranslation();

  return (
    <View style={{ flex: 1, backgroundColor: themeFile.colors.bg }}>
      <SettingsScreen navigation={navigation} />
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={() =>
          showAlert(
            t("logoutAlertTitle") || "Sign Out",
            t("logoutAlertMessage") || "Are you sure you want to sign out?",
            [
              { text: t("cancel") || "Cancel", style: "cancel" },
              {
                text: t("signOut") || "Sign Out",
                onPress: handleSignOut,
                style: "destructive",
              },
            ]
          )
        }
      >
        <Text style={styles.signOutText}>{t("signOut") || "Sign Out"}</Text>
      </TouchableOpacity>
    </View>
  );
}

// Bottom Bar
function AppTabs() {
  const { t, i18n } = useTranslation();

  return (
    <AnyTab.Navigator key={i18n.language}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: themeFile.colors.primary,
          borderTopWidth: 0,
          height: 75,
          paddingBottom: 8,
          borderTopLeftRadius: 15,
          borderTopRightRadius: 15,
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
        },
        tabBarActiveTintColor: themeFile.colors.white,
        tabBarInactiveTintColor: themeFile.colors.light,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
      }}
    >
      <AnyTab.Screen
        name="LandingPage"
        component={LandingScreen}
        options={{
          tabBarLabel: ({ color }: { color: string }) => (
            <Text style={{ color, fontSize: 12, fontWeight: '600' }}>{t("home")}</Text>
          ),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
      <AnyTab.Screen
        name="Resources"
        component={ResourcesScreen}
        options={{
          tabBarLabel: t("resources") || "Resources",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="menu-book" size={size} color={color} />
          ),
        }}
      />
      <AnyTab.Screen
        name="Appointments"
        component={AppointmentsScreen}
        options={{
          tabBarLabel: ({ color }: { color: string }) => (
            <Text style={{ color, fontSize: 12, fontWeight: '600' }}>{t("appointments")}</Text>
          ),
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="event" size={size} color={color} />
          ),
        }}
      />
      <AnyTab.Screen
        name="Settings"
        component={SettingsScreenWrapper}
        options={{
          tabBarLabel: t("settings") || "Settings",
          tabBarIcon: ({ color, size }: { color: string; size: number }) => (
            <MaterialIcons name="settings" size={size} color={color} />
          ),
        }}
      />
    </AnyTab.Navigator>
  );
}

function AppTabsWithFeedback() {
  return (
    <FeedbackProvider>
      <AppTabs />
    </FeedbackProvider>
  );
}

// Root Stack
export default function AppRoot() {
  // The server rejected our token: it expired or the password was changed elsewhere.
  useEffect(() => {
    setUnauthorizedHandler(async () => {
      await clearPrivateData();
      resetTo("Welcome");
      showAlert(i18n.t("error"), i18n.t("sessionExpired"));
    });
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <NavigationContainer ref={navigationRef} theme={navTheme}>
        <AnyStack.Navigator screenOptions={{ headerShown: false }}>
          <AnyStack.Screen name="Welcome" component={WelcomeScreen} />
          <AnyStack.Screen name="SignUp" component={SignUpScreen} />
          <AnyStack.Screen name="AppTabs" component={AppTabsWithFeedback} />
          <AnyStack.Screen
            name="Privacy"
            component={PrivacyScreen}
            options={{ headerShown: true, title: "", headerTintColor: themeFile.colors.white }}
          />
        </AnyStack.Navigator>
      </NavigationContainer>
    </I18nextProvider>
  );
}

const styles = StyleSheet.create({
  signOutButton: {
    margin: 20,
    padding: 12,
    backgroundColor: themeFile.colors.primary,
    borderRadius: 8,
    alignItems: "center",
  },
  signOutText: {
    color: themeFile.colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
});