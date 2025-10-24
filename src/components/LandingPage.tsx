import React from "react";
import { View, Text, TouchableOpacity, Alert, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";

import LandingScreen from "../app/screens/LandingScreen";
import ResourcesScreen from "../app/screens/Resources";
import AppointmentsScreen from "../app/screens/Appointments";
import SettingsScreen from "../app/screens/Settings";
import themeFile from "../theme";
import { useTranslation } from "react-i18next";

const Tab = createBottomTabNavigator();
const AnyTab: any = Tab;

const handleSignOut = async (navigation: any) => {
  try {
    await AsyncStorage.removeItem("user");
    await AsyncStorage.removeItem("userToken");
    navigation.reset({ index: 0, routes: [{ name: "Welcome" }] });
  } catch (error) {
    console.error("Error signing out:", error);
  }
};

function SettingsScreenWrapper({ navigation }: { navigation: any }) {
  return (
    <View style={{ flex: 1, backgroundColor: themeFile.colors.bg }}>
      <SettingsScreen navigation={navigation} />
      <TouchableOpacity
        style={styles.signOutButton}
        onPress={() => {
          Alert.alert(
            "Sign Out",
            "Are you sure you want to sign out?",
            [
              { text: "Cancel", style: "cancel" },
              { text: "Sign Out", onPress: () => handleSignOut(navigation) },
            ],
            { cancelable: true }
          );
        }}
      >
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function AppTabs() {
  const { t, i18n } = useTranslation();
  // key the navigator on current language so tab labels update when language changes
  return (
    <AnyTab.Navigator
      key={i18n.language}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: themeFile.colors.primary, borderTopWidth: 0, height: 65, paddingBottom: 8 },
        tabBarActiveTintColor: themeFile.colors.white,
        tabBarInactiveTintColor: themeFile.colors.mid,
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600" },
      }}
    >
      <AnyTab.Screen
        name="Home"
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


const styles = StyleSheet.create({
  signOutButton: {
    margin: 20,
    padding: 12,
    backgroundColor: themeFile.colors.mid,
    borderRadius: 8,
    alignItems: "center",
  },
  signOutText: {
    color: themeFile.colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
});