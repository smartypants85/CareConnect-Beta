import { createNavigationContainerRef } from "@react-navigation/native";

export type RootStackParamList = {
  Welcome: undefined;
  SignUp: undefined;
  AppTabs: undefined;
  Privacy: undefined;
  ClinicMatch: undefined;
};

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

/** Replaces the whole history. Works from inside the tabs, where navigation.reset only affects the tabs. */
export function resetTo(name: keyof RootStackParamList) {
  if (navigationRef.isReady()) navigationRef.reset({ index: 0, routes: [{ name }] });
}
