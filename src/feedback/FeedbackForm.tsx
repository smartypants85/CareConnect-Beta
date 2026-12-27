import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { api, Appointment, errorKey, InfoCorrect, VisitOutcome, WrongInfo } from "../api/client";
import themeFile from "../theme";

const OUTCOMES: { value: VisitOutcome; label: string }[] = [
  { value: "seen", label: "feedbackSeen" },
  { value: "turned_away", label: "feedbackTurnedAway" },
  { value: "did_not_go", label: "feedbackDidNotGo" },
];
const INFO_ANSWERS: { value: InfoCorrect; label: string }[] = [
  { value: "yes", label: "feedbackInfoYes" },
  { value: "no", label: "feedbackInfoNo" },
  { value: "not_sure", label: "feedbackInfoNotSure" },
];
const WRONG_ITEMS: { value: WrongInfo; label: string }[] = [
  { value: "phone", label: "feedbackWrongPhone" },
  { value: "address", label: "feedbackWrongAddress" },
  { value: "hours", label: "feedbackWrongHours" },
  { value: "insurance", label: "feedbackWrongInsurance" },
  { value: "languages", label: "feedbackWrongLanguages" },
  { value: "cost", label: "feedbackWrongCost" },
  { value: "services", label: "feedbackWrongServices" },
];

type Props = {
  appointment: Appointment;
  onSent: (updated: Appointment) => void;
  onClose: () => void;
};

export default function FeedbackForm({ appointment, onSent, onClose }: Props) {
  const { t, i18n } = useTranslation();
  const [outcome, setOutcome] = useState<VisitOutcome | null>(null);
  const [infoCorrect, setInfoCorrect] = useState<InfoCorrect | null>(null);
  const [wrongInfo, setWrongInfo] = useState<WrongInfo[]>([]);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const rtl = i18n.dir() === "rtl";
  const align = { textAlign: rtl ? "right" : "left" } as const;
  const row = { flexDirection: rtl ? "row-reverse" : "row" } as const;

  const went = outcome === "seen" || outcome === "turned_away";
  const ready = outcome === "did_not_go" || (went && infoCorrect !== null);

  const toggleWrong = (item: WrongInfo) =>
    setWrongInfo((list) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item]));

  const send = async () => {
    if (!outcome || !ready || sending) return;
    setSending(true);
    setError("");
    try {
      const updated = await api.sendFeedback(appointment.id, {
        outcome,
        infoCorrect: went ? infoCorrect : null,
        wrongInfo: went && infoCorrect === "no" ? wrongInfo : [],
        comment: comment.trim(),
      });
      onSent(updated);
      setDone(true);
    } catch (err) {
      setError(t(errorKey(err, "feedbackFailed")));
    } finally {
      setSending(false);
    }
  };

  const option = (label: string, selected: boolean, onPress: () => void, role: "radio" | "checkbox") => (
    <TouchableOpacity
      key={label}
      style={[styles.option, selected && styles.optionSelected]}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
    >
      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{t(label)}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={styles.sheet}>
          {done ? (
            <>
              <Text style={[styles.title, align]}>{t("feedbackThanksTitle")}</Text>
              <Text style={[styles.visit, align]}>{t("feedbackThanksBody")}</Text>
              <TouchableOpacity style={styles.button} onPress={onClose} accessibilityRole="button">
                <Text style={styles.buttonText}>{t("feedbackClose")}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
                <Text style={[styles.title, align]}>{t("feedbackTitle")}</Text>
                <Text style={[styles.visit, align]}>
                  {appointment.provider}
                  {"\n"}
                  {appointment.date} • {appointment.time}
                </Text>

                <Text style={[styles.question, align]}>{t("feedbackOutcomeQuestion")}</Text>
                <View style={[styles.options, row]}>
                  {OUTCOMES.map((o) => option(o.label, outcome === o.value, () => setOutcome(o.value), "radio"))}
                </View>

                {went && (
                  <>
                    <Text style={[styles.question, align]}>{t("feedbackInfoQuestion")}</Text>
                    <View style={[styles.options, row]}>
                      {INFO_ANSWERS.map((a) =>
                        option(a.label, infoCorrect === a.value, () => setInfoCorrect(a.value), "radio")
                      )}
                    </View>
                  </>
                )}

                {went && infoCorrect === "no" && (
                  <>
                    <Text style={[styles.question, align]}>{t("feedbackWrongQuestion")}</Text>
                    <View style={[styles.options, row]}>
                      {WRONG_ITEMS.map((w) =>
                        option(w.label, wrongInfo.includes(w.value), () => toggleWrong(w.value), "checkbox")
                      )}
                    </View>
                  </>
                )}

                {outcome && (
                  <>
                    <Text style={[styles.question, align]}>{t("feedbackCommentLabel")}</Text>
                    <TextInput
                      style={[styles.input, align]}
                      value={comment}
                      onChangeText={setComment}
                      accessibilityLabel={t("feedbackCommentLabel")}
                      maxLength={1000}
                      multiline
                    />
                  </>
                )}
              </ScrollView>

              {!!error && <Text style={[styles.error, align]}>{error}</Text>}

              <TouchableOpacity
                style={[styles.button, (!ready || sending) && styles.buttonDisabled]}
                onPress={send}
                disabled={!ready || sending}
                accessibilityRole="button"
              >
                <Text style={styles.buttonText}>{t("feedbackSend")}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.later} onPress={onClose} accessibilityRole="button">
                <Text style={styles.laterText}>{t("feedbackNotNow")}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  sheet: {
    backgroundColor: themeFile.colors.white,
    borderRadius: 12,
    padding: 20,
    width: "90%",
    maxWidth: 420,
    maxHeight: "85%",
  },
  scroll: { flexShrink: 1, flexGrow: 0, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: "700", color: themeFile.colors.primary, marginBottom: 6 },
  visit: { color: themeFile.colors.text, lineHeight: 20, marginBottom: 16 },
  question: { fontSize: 16, fontWeight: "600", color: themeFile.colors.primary, marginBottom: 8 },
  options: { flexWrap: "wrap", gap: 8, marginBottom: 16 },
  option: {
    borderWidth: 1,
    borderColor: themeFile.colors.mid,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: themeFile.colors.white,
  },
  optionSelected: { backgroundColor: themeFile.colors.mid },
  optionText: { color: themeFile.colors.primary, fontWeight: "600" },
  optionTextSelected: { color: themeFile.colors.white },
  input: {
    minHeight: 80,
    textAlignVertical: "top",
    borderWidth: 1,
    borderColor: themeFile.colors.mid,
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    color: themeFile.colors.text,
  },
  error: { color: themeFile.colors.danger, marginBottom: 12 },
  button: { backgroundColor: themeFile.colors.primary, borderRadius: 8, padding: 14, alignItems: "center" },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: themeFile.colors.white, fontWeight: "700", fontSize: 16 },
  later: { padding: 12, alignItems: "center" },
  laterText: { color: themeFile.colors.muted, fontWeight: "600" },
});
