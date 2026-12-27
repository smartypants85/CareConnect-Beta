import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { api, Session, User } from "./client";

export const APPOINTMENTS_CACHE_KEY = "appointmentsCache";
/** Ids of appointments the person chose not to review when asked. */
export const FEEDBACK_DISMISSED_KEY = "feedbackDismissed";

/** Earlier versions kept the password on the device; tokens replace it. */
async function removeStoredPassword() {
  if (Platform.OS === "web") return;
  try {
    await SecureStore.deleteItemAsync("userPassword");
  } catch (err) {
    console.warn("Could not remove the old stored password", err);
  }
}

export const saveUser = (user: User) => AsyncStorage.setItem("user", JSON.stringify(user));

export async function startSession({ user, token }: Session) {
  await AsyncStorage.removeItem(APPOINTMENTS_CACHE_KEY);
  await saveUser(user);
  await AsyncStorage.setItem("userToken", token);
  await removeStoredPassword();
}

/** Clears private data but keeps the username and language to prefill the login form. */
export async function clearPrivateData() {
  const raw = await AsyncStorage.getItem("user");
  if (raw) {
    const { username, language } = JSON.parse(raw);
    await AsyncStorage.setItem("user", JSON.stringify({ username, language }));
  }
  await AsyncStorage.multiRemove(["userToken", APPOINTMENTS_CACHE_KEY, FEEDBACK_DISMISSED_KEY]);
}

export async function signOut() {
  try {
    await api.logout();
  } catch (err) {
    // Still sign out on this device when the server can't be reached.
    console.warn("Could not end the session on the server", err);
  }
  await clearPrivateData();
}

export async function deleteAccount() {
  await api.deleteMe();
  await AsyncStorage.multiRemove(["user", "userToken", "userLanguage", APPOINTMENTS_CACHE_KEY, FEEDBACK_DISMISSED_KEY]);
  await removeStoredPassword();
}
