import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import themeFile from "../theme";
import { Language, LANGUAGES } from "../match";

const GREETINGS: Record<Language, { hello: string; choose: string; name: string }> = {
  en: { hello: "Hello", choose: "Choose your language", name: "English" },
  es: { hello: "Hola", choose: "Elige tu idioma", name: "Español" },
  fr: { hello: "Bonjour", choose: "Choisissez votre langue", name: "Français" },
  ru: { hello: "Здравствуйте", choose: "Выберите язык", name: "Русский" },
  ar: { hello: "مرحبًا", choose: "اختر لغتك", name: "العربية" },
  zh: { hello: "你好", choose: "选择您的语言", name: "中文" },
};

const HOLD_MS = 1800;
const FADE_MS = 450;

/** Greets the user in each language in turn until they pick one. */
export default function LanguageGreeting({ onChoose }: { onChoose: (language: Language) => void }) {
  const [index, setIndex] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let stopped = false;
    const advance = () => setIndex((i) => (i + 1) % LANGUAGES.length);
    const fade = (toValue: number) =>
      Animated.timing(opacity, { toValue, duration: reduceMotion ? 0 : FADE_MS, useNativeDriver: true });
    fade(1).start();
    const timer = setTimeout(() => {
      if (reduceMotion) advance();
      else fade(0).start(() => !stopped && advance());
    }, HOLD_MS + FADE_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
      opacity.stopAnimation();
    };
  }, [index, reduceMotion]);

  const greeting = GREETINGS[LANGUAGES[index]];
  return (
    <View style={styles.container}>
      <Animated.View style={[styles.greeting, { opacity }]} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Text style={styles.hello} numberOfLines={1} adjustsFontSizeToFit>{greeting.hello}</Text>
        <Text style={styles.choose}>{greeting.choose}</Text>
      </Animated.View>
      <View style={styles.languages}>
        {LANGUAGES.map((code) => (
          <TouchableOpacity key={code} accessibilityRole="button" style={styles.language} onPress={() => onChoose(code)}>
            <Text style={styles.languageText}>{GREETINGS[code].name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%", alignItems: "center" },
  greeting: { height: 150, width: "100%", alignItems: "center", justifyContent: "center", marginBottom: 24 },
  hello: { fontSize: 52, lineHeight: 72, fontWeight: "300", color: themeFile.colors.white, textAlign: "center" },
  choose: { fontSize: 18, color: themeFile.colors.light, marginTop: 8, textAlign: "center" },
  languages: { width: "100%", flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  language: {
    width: "48%",
    paddingVertical: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: themeFile.colors.light,
    alignItems: "center",
  },
  languageText: { color: themeFile.colors.white, fontSize: 18, fontWeight: "600" },
});
