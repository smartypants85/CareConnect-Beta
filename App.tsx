import React from "react";
import { Provider as PaperProvider, DefaultTheme } from "react-native-paper";
import AppRoot from "./src/app/AppRoot";
import themeFile from "./src/theme";

const theme = {
  ...DefaultTheme,
  roundness: 16,
  colors: {
    ...DefaultTheme.colors,
    primary: themeFile.colors.primary,
    accent: themeFile.colors.mid,
    background: themeFile.colors.bg,
    surface: themeFile.colors.white,
    text: themeFile.colors.text,
  },
};

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <AppRoot />
    </PaperProvider>
  );
}