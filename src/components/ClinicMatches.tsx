import React from "react";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";
import themeFile from "../theme";
import type { Answers, LanguageStatus, Match, NeedStatus } from "../match";
import { showAlert } from "../utils/alert";

const LANGUAGE_KEYS: Record<LanguageStatus, string> = {
  staff: "matchLangStaff",
  interpreter: "matchLangInterpreter",
  written: "matchLangWritten",
  ask: "matchLangAsk",
  unknown: "matchLangUnknown",
};

const NEED_KEYS: Record<NeedStatus, string> = {
  site: "matchNeedYes",
  organization: "matchNeedOrg",
  unknown: "matchNeedCheck",
};

/** Keeps addresses and phone numbers in order inside Arabic text. */
const ltr = (s: string) => `\u2066${s}\u2069`;

const formatPhone = (p: string) => `(${p.slice(0, 3)}) ${p.slice(3, 6)}-${p.slice(6)}`;

export default function ClinicMatches({ matches, answers, rtl }: { matches: Match[]; answers: Answers; rtl: boolean }) {
  const { t } = useTranslation();
  const align = rtl ? styles.rtl : undefined;

  const open = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      showAlert(t("error"), t("matchOpenFailed"));
    }
  };

  const reason = (ok: boolean, text: string) => (
    <Text style={[ok ? styles.good : styles.check, align]}>{ok ? "✓" : "•"} {text}</Text>
  );

  return (
    <View style={styles.container}>
      {matches.map(({ clinic, miles, language, insuranceListed, need }) => {
        const insurance = t(`matchInsurance_${answers.insurance === "unsure" ? "uninsured" : answers.insurance}`);
        const needName = t(`matchNeed_${answers.need}`);
        return (
          <View key={clinic.id} style={styles.card}>
            <Text style={[styles.name, align]}>{clinic.name}</Text>
            <Text style={[styles.meta, align]}>{ltr(`${clinic.address}, ${clinic.city}, ${clinic.state} ${clinic.zip}`)}</Text>
            <Text style={[styles.meta, align]}>{t("matchDistance", { miles: Math.max(1, Math.round(miles)) })}</Text>
            <View style={styles.reasons}>
              {reason(language === "staff" || language === "interpreter", t(LANGUAGE_KEYS[language], { language: t(`languageNames.${answers.language}`) }))}
              {reason(insuranceListed, t(insuranceListed ? "matchInsuranceYes" : "matchInsuranceCheck", { insurance }))}
              {reason(need === "site", t(NEED_KEYS[need], { need: needName }))}
            </View>
            <TouchableOpacity accessibilityRole="link" style={styles.book} onPress={() => open(clinic.bookingUrl ?? clinic.website)}>
              <Text style={styles.bookText}>{t(clinic.bookingUrl ? "matchBook" : "matchWebsite")}</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="link" style={styles.call} onPress={() => open(`tel:${clinic.phone}`)}>
              <Text style={styles.callText}>{t("matchCall", { phone: ltr(formatPhone(clinic.phone)) })}</Text>
            </TouchableOpacity>
          </View>
        );
      })}
      <Text style={[styles.note, align]}>{t("matchResultsNote")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },
  rtl: { textAlign: "right", writingDirection: "rtl" },
  card: { padding: 16, backgroundColor: themeFile.colors.white, borderRadius: 12, marginBottom: 14 },
  name: { fontWeight: "700", fontSize: 18, color: themeFile.colors.primary },
  meta: { color: themeFile.colors.muted, marginTop: 4 },
  reasons: { marginVertical: 10 },
  good: { color: themeFile.colors.text, fontWeight: "600", marginTop: 4 },
  check: { color: themeFile.colors.muted, marginTop: 4 },
  book: { padding: 14, borderRadius: 8, backgroundColor: themeFile.colors.mid, alignItems: "center" },
  bookText: { color: themeFile.colors.white, fontWeight: "700", fontSize: 16 },
  call: { paddingTop: 14, paddingBottom: 4, alignItems: "center" },
  callText: { color: themeFile.colors.mid, fontWeight: "600", fontSize: 16 },
  note: { color: themeFile.colors.light, marginBottom: 16 },
});
