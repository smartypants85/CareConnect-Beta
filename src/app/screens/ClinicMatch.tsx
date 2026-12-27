import React, { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTranslation } from "react-i18next";
import { api } from "../../api/client";
import { saveUser } from "../../api/session";
import ClinicMatches from "../../components/ClinicMatches";
import LanguageGreeting from "../../components/LanguageGreeting";
import { Answers, findClinics, INSURANCES, isCoveredZip, Language, NEEDS } from "../../match";
import themeFile from "../../theme";
import type { RootStackParamList } from "../navigation";

/** Set once the questions have been shown, so they only open by themselves the first time. */
export const MATCH_SEEN_KEY = "clinicMatchSeen";

type Props = NativeStackScreenProps<RootStackParamList, "ClinicMatch">;

// Language comes first so the other questions appear in it.
const STEPS = ["language", "need", "insurance", "zip", "results"] as const;
const QUESTIONS = STEPS.length - 1;

export default function ClinicMatchScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const [step, setStep] = useState(0);
  // Kept in memory only: these answers say something about the person's health.
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const [zip, setZip] = useState("");
  const [zipError, setZipError] = useState("");
  const scroll = useRef<ScrollView>(null);
  const rtl = i18n.language === "ar";
  const align = rtl ? styles.rtl : undefined;

  useEffect(() => {
    AsyncStorage.setItem(MATCH_SEEN_KEY, "1").catch((err) => console.warn("Could not remember the questions were shown", err));
  }, []);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const answer = (change: Partial<Answers>) => {
    setAnswers((prev) => ({ ...prev, ...change }));
    setStep((s) => s + 1);
  };

  const chooseLanguage = async (language: Language) => {
    answer({ language });
    await i18n.changeLanguage(language);
    try {
      await saveUser(await api.updateMe({ language }));
    } catch (err) {
      console.warn("Could not save the language to the profile", err);
    }
  };

  const submitZip = () => {
    if (!/^\d{5}$/.test(zip)) setZipError("matchZipInvalid");
    else if (!isCoveredZip(zip)) setZipError("matchZipNotCovered");
    else {
      setZipError("");
      answer({ zip });
    }
  };

  const close = () => navigation.goBack();
  const current = STEPS[step];
  const matches = current === "results" ? findClinics(answers as Answers) ?? [] : [];

  const choices = <T extends string>(values: readonly T[], prefix: string, selected: T | undefined, choose: (value: T) => void) =>
    values.map((value) => (
      <TouchableOpacity
        key={value}
        accessibilityRole="button"
        accessibilityState={{ selected: selected === value }}
        style={[styles.choice, selected === value && styles.choiceSelected]}
        onPress={() => choose(value)}
      >
        <Text style={[styles.choiceText, align]}>{t(`${prefix}_${value}`)}</Text>
      </TouchableOpacity>
    ));

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView ref={scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {current === "results" ? null : <Text style={styles.step}>{t("matchStepOf", { step: step + 1, total: QUESTIONS })}</Text>}

        {current === "language" ? (
          <>
            <LanguageGreeting onChoose={chooseLanguage} />
            <Text style={styles.intro}>{t("matchIntro")}</Text>
          </>
        ) : null}

        {current === "need" ? (
          <>
            <Text style={styles.title}>{t("matchNeedTitle")}</Text>
            {choices(NEEDS, "matchNeed", answers.need, (need) => answer({ need }))}
            <Text style={styles.intro}>{t("matchEmergency")}</Text>
          </>
        ) : null}

        {current === "insurance" ? (
          <>
            <Text style={styles.title}>{t("matchInsuranceTitle")}</Text>
            {choices(INSURANCES, "matchInsurance", answers.insurance, (insurance) => answer({ insurance }))}
          </>
        ) : null}

        {current === "zip" ? (
          <>
            <Text style={styles.title}>{t("matchZipTitle")}</Text>
            <TextInput
              style={styles.input}
              accessibilityLabel={t("matchZipTitle")}
              placeholder={t("matchZipPlaceholder")}
              placeholderTextColor={themeFile.colors.placeholder}
              keyboardType="number-pad"
              textContentType="postalCode"
              maxLength={5}
              value={zip}
              onChangeText={(text) => {
                setZip(text.replace(/\D/g, ""));
                setZipError("");
              }}
              onSubmitEditing={submitZip}
            />
            {zipError ? <Text accessibilityRole="alert" style={styles.error}>{t(zipError)}</Text> : null}
            <TouchableOpacity accessibilityRole="button" style={styles.primary} onPress={submitZip}>
              <Text style={styles.primaryText}>{t("matchSee")}</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {current === "results" ? (
          <>
            <Text style={styles.title}>{t("matchResultsTitle")}</Text>
            <ClinicMatches matches={matches} answers={answers as Answers} rtl={rtl} />
            <TouchableOpacity accessibilityRole="button" style={styles.primary} onPress={close}>
              <Text style={styles.primaryText}>{t("matchDone")}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={() => setStep(0)}>
              <Text style={styles.secondaryText}>{t("matchRestart")}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            {step > 0 ? (
              <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={() => setStep(step - 1)}>
                <Text style={styles.secondaryText}>{t("matchBack")}</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity accessibilityRole="button" style={styles.secondary} onPress={close}>
              <Text style={styles.secondaryText}>{t("matchSkip")}</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: themeFile.colors.primary },
  container: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingTop: 70, paddingBottom: 40, width: "100%", maxWidth: 560, alignSelf: "center" },
  rtl: { textAlign: "right", writingDirection: "rtl" },
  step: { color: themeFile.colors.light, textAlign: "center", marginBottom: 12 },
  title: { fontSize: 28, fontWeight: "700", color: themeFile.colors.white, textAlign: "center", marginBottom: 24 },
  intro: { fontSize: 16, color: themeFile.colors.light, textAlign: "center", marginTop: 12 },
  choice: { padding: 16, borderRadius: 8, backgroundColor: themeFile.colors.white, marginBottom: 12, borderWidth: 2, borderColor: themeFile.colors.white },
  choiceSelected: { borderColor: themeFile.colors.mid, backgroundColor: themeFile.colors.light },
  choiceText: { fontSize: 17, fontWeight: "600", color: themeFile.colors.primary },
  input: { padding: 14, borderRadius: 8, backgroundColor: themeFile.colors.white, color: themeFile.colors.text, fontSize: 20, textAlign: "center", marginBottom: 12 },
  error: { color: themeFile.colors.white, fontWeight: "600", textAlign: "center", marginBottom: 12 },
  primary: { padding: 16, borderRadius: 8, backgroundColor: themeFile.colors.mid, alignItems: "center" },
  primaryText: { color: themeFile.colors.white, fontWeight: "700", fontSize: 16 },
  secondary: { padding: 14, alignItems: "center" },
  secondaryText: { color: themeFile.colors.light, fontWeight: "600", fontSize: 16 },
});
