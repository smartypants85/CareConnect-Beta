import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from "react-native";
import { Calendar } from "react-native-calendars";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from "react-i18next";
import themeFile from "../../theme";
import { api, Appointment, errorKey } from "../../api/client";
import { APPOINTMENTS_CACHE_KEY } from "../../api/session";
import { showAlert } from "../../utils/alert";
import { useFeedback } from "../../feedback/FeedbackProvider";
import { ASK_AFTER_MS, hasStarted, startTime } from "../../feedback/timing";
let DateTimePicker: any = null;
try {
  DateTimePicker = eval("require")("@react-native-datetimepicker/datetimepicker");
} catch (e) {
  DateTimePicker = null;
}

type MarkedDates = {
  [date: string]: {
    customStyles: {
      container: object;
      text: object;
    };
  };
};

export default function AppointmentsScreen() {
  const { t } = useTranslation();
  const { askAbout, sent } = useFeedback();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [provider, setProvider] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const dateInputRef = useRef<any>(null);
  const timeInputRef = useRef<any>(null);
  const [dateValue, setDateValue] = useState<Date | null>(null);
  const [markedDates, setMarkedDates] = useState<MarkedDates>({});
  const flatListRef = useRef<FlatList<Appointment> | null>(null);
  const previewDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saving, setSaving] = useState(false);
  const lastMarkedDatesJson = useRef<string | null>(null);

  useEffect(() => {
    (async () => {
      await loadAppointments();

      if (Platform.OS !== "web" && Device.isDevice) {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== "granted") {
          showAlert(
            t("permissionRequiredTitle") || "Permission required",
            t("permissionRequiredBody") || "Enable notifications to receive appointment alerts."
          );
        }
      }
    })();
  }, []);

  // Keeps a copy on the device so the list still opens without a connection.
  const showAppointments = (list: Appointment[]) => {
    setAppointments(list);
    AsyncStorage.setItem(APPOINTMENTS_CACHE_KEY, JSON.stringify(list)).catch((err) =>
      console.warn("Could not cache appointments", err)
    );
  };

  const loadAppointments = async () => {
    try {
      const list = await api.listAppointments();
      showAppointments(list);
      await offerLocalUpload(list);
    } catch (err) {
      const cached = await AsyncStorage.getItem(APPOINTMENTS_CACHE_KEY);
      if (cached) setAppointments(JSON.parse(cached));
      if (errorKey(err, "") !== "sessionExpired") {
        showAlert(t("errorTitle") || "Error", t(errorKey(err, "appointmentsLoadFailed")));
      }
    }
  };

  // Versions before the API stored appointments only on the device, under "appointments".
  const offerLocalUpload = async (serverList: Appointment[]) => {
    const raw = await AsyncStorage.getItem("appointments");
    const local: Appointment[] = raw ? JSON.parse(raw) : [];
    if (local.length === 0 || (await AsyncStorage.getItem("appointmentsUploadDeclined"))) return;
    showAlert(t("uploadAppointmentsTitle"), t("uploadAppointmentsBody", { number: local.length }), [
      {
        text: t("cancel") || "Cancel",
        style: "cancel",
        onPress: () => AsyncStorage.setItem("appointmentsUploadDeclined", "1"),
      },
      {
        text: t("upload"),
        onPress: async () => {
          const uploaded = [...serverList];
          const remaining = [...local];
          try {
            while (remaining.length > 0) {
              const { provider, date, time } = remaining[0];
              uploaded.push(await api.createAppointment({ provider, date, time }));
              remaining.shift();
              // Saved after each one so a retry never uploads duplicates.
              await AsyncStorage.setItem("appointments", JSON.stringify(remaining));
            }
          } catch (err) {
            showAlert(t("errorTitle") || "Error", t(errorKey(err, "appointmentSaveFailed")));
          }
          showAppointments(uploaded);
        },
      },
    ]);
  };

  const buildMarkedDates = (appts: Appointment[], previewDate?: string) => {
    const result: MarkedDates = {};
    appts.forEach((appt) => {
      result[appt.date] = {
        customStyles: {
          container: {
            borderWidth: 2,
            borderColor: themeFile.colors.primary,
            borderRadius: 8,
            backgroundColor: themeFile.colors.card,
          },
          text: { color: themeFile.colors.primary, fontWeight: "700" },
        },
      };
    });

    if (previewDate && !result[previewDate]) {
      result[previewDate] = {
        customStyles: {
          container: {
            borderWidth: 1,
            borderColor: themeFile.colors.mid,
            borderRadius: 8,
            backgroundColor: themeFile.colors.bg,
          },
          text: { color: themeFile.colors.mid, fontWeight: "600" },
        },
      };
    }

    return result;
  };

  const isValidDate = (s: string) => {
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return false;
    const [_, y, mo, d] = m;
    const yr = parseInt(y, 10);
    const month = parseInt(mo, 10);
    const day = parseInt(d, 10);
    const dt = new Date(yr, month - 1, day);
    return dt.getFullYear() === yr && dt.getMonth() === month - 1 && dt.getDate() === day;
  };

  const isValidTime = (s: string) => {
    if (!s) return false;
    const re = /^(0?[0-9]|1[0-9]|2[0-3]):[0-5][0-9](\s?(AM|PM))?$/i;
    return re.test(s.trim());
  };

  const notifyAt = async (when: number, title: string, body: string) => {
    const seconds = (when - Date.now()) / 1000;
    if (seconds < 1) return; // already past, nothing to remind about
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: "default" },
      trigger: { type: "timeInterval", seconds } as any,
    });
  };

  const scheduleNotifications = async (appt: Appointment) => {
    const start = startTime(appt);
    if (start === undefined) return;
    try {
      await notifyAt(
        start,
        t("upcomingAppointmentTitle") || "Upcoming Appointment",
        t("upcomingAppointmentBody", { provider: appt.provider, time: appt.time })
      );
      // Opening the app from this one brings up the feedback form.
      await notifyAt(start + ASK_AFTER_MS, t("feedbackTitle"), t("feedbackReminderBody", { provider: appt.provider }));
    } catch (e) {
      // ignore errors in Expo Go
    }
  };

  const handleAddAppointment = async () => {
    if (!provider || !date || !time) {
      showAlert(t("errorTitle") || "Error", t("fillAllFields") || "Please fill out all fields.");
      return;
    }

    if (!isValidDate(date)) {
      showAlert(t("errorTitle") || "Error", t("date") + " must be a valid date (YYYY-MM-DD)");
      return;
    }

    if (!isValidTime(time)) {
      showAlert(t("errorTitle") || "Error", "Time must be in format HH:MM AM/PM (e.g. 10:00 AM)");
      return;
    }

    let newAppt: Appointment;
    setSaving(true);
    try {
      newAppt = await api.createAppointment({ provider, date, time });
    } catch (err) {
      showAlert(t("errorTitle") || "Error", t(errorKey(err, "appointmentSaveFailed")));
      return;
    } finally {
      setSaving(false);
    }
    showAppointments([...appointments, newAppt]);

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 150);
    scheduleNotifications(newAppt);

    setProvider("");
    setDate("");
    setTime("");
  };

  // Update calendar marks when the list changes.
  useEffect(() => {
    // baseline marked dates from appointments — only update state when different
    const md = buildMarkedDates(appointments);
    const serialized = JSON.stringify(md);
    if (lastMarkedDatesJson.current !== serialized) {
      lastMarkedDatesJson.current = serialized;
      setMarkedDates(md);
    }
  }, [appointments]);

  // Debounced preview marking: update calendar preview only after user stops typing
  useEffect(() => {
    if (previewDebounceRef.current) {
      clearTimeout(previewDebounceRef.current);
      previewDebounceRef.current = null;
    }

    previewDebounceRef.current = setTimeout(() => {
      const isoDateMatch = date.match(/^\d{4}-\d{2}-\d{2}$/);
      if (isoDateMatch) {
        const md = buildMarkedDates(appointments, date);
        const serialized = JSON.stringify(md);
        if (lastMarkedDatesJson.current !== serialized) {
          lastMarkedDatesJson.current = serialized;
          setMarkedDates(md);
        }
      }
    }, 250);

    return () => {
      if (previewDebounceRef.current) {
        clearTimeout(previewDebounceRef.current);
        previewDebounceRef.current = null;
      }
    };
  }, [date, appointments]);

  const renderItem = useCallback(({ item }: { item: Appointment }) => (
    <View style={styles.card}>
      <Text style={styles.provider}>{item.provider}</Text>
      <Text style={styles.datetime}>{item.date} • {item.time}</Text>
      {item.feedback || sent[item.id] ? (
        <Text style={styles.feedbackSent}>✓ {t("feedbackSent")}</Text>
      ) : hasStarted(item, Date.now()) ? (
        <TouchableOpacity style={styles.feedbackButton} onPress={() => askAbout(item)} accessibilityRole="button">
          <Text style={styles.buttonText}>{t("feedbackGive")}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  ), [askAbout, sent, t]);

  const handleDatePress = useCallback(() => {
    setShowDatePicker(true);
    setTimeout(() => dateInputRef.current?.focus(), 60);
  }, []);

  const handleTimePress = useCallback(() => {
    setShowTimePicker(true);
    setTimeout(() => timeInputRef.current?.focus(), 60);
  }, []);

  const handleClearDate = useCallback(() => { setDate(""); setDateValue(null); }, []);
  const handleClearTime = useCallback(() => { setTime(""); }, []);

  const onDatePicked = useCallback((selected?: Date) => {
    setShowDatePicker(false);
    if (selected) {
      const yyyy = selected.getFullYear();
      const mm = String(selected.getMonth() + 1).padStart(2, '0');
      const dd = String(selected.getDate()).padStart(2, '0');
      setDate(`${yyyy}-${mm}-${dd}`);
      setDateValue(selected);
    }
  }, []);

  const onTimePicked = useCallback((selected?: Date) => {
    setShowTimePicker(false);
    if (selected) {
      const hours = selected.getHours();
      const minutes = String(selected.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hour12 = ((hours + 11) % 12) + 1;
      setTime(`${hour12}:${minutes} ${ampm}`);
    }
  }, []);

  const header = useMemo(() => (
    // Use padding on iOS to shift content — on Android avoid the 'height' behavior which
    // can cause larger layout jumps when the keyboard opens.
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 20}>
      <View>
        <Text style={styles.title}>{t("myAppointments") || "My Appointments"}</Text>
        <Text style={styles.info}>{t("appointmentsInfo") || "Use this space to keep track of your appointment details."}</Text>

        <View style={styles.calendarWrap}>
          <Calendar
            style={styles.calendar}
            markingType={"custom"}
            markedDates={markedDates}
            theme={{
              calendarBackground: themeFile.colors.white,
              textSectionTitleColor: themeFile.colors.primary,
              todayTextColor: themeFile.colors.primary,
              dayTextColor: themeFile.colors.primary,
              textDisabledColor: themeFile.colors.light,
              arrowColor: themeFile.colors.primary,
              monthTextColor: themeFile.colors.primary,
            }}
          />
        </View>

        <View style={styles.form}>
          <TextInput placeholder={t("providerName") || "Provider Name"} value={provider} onChangeText={setProvider} style={styles.input} returnKeyType="done" onSubmitEditing={() => Keyboard.dismiss()} />

          {/* Date entry: single entry point */}
          {DateTimePicker ? (
            <>
              <TouchableOpacity style={[styles.input, styles.pickerButton]} onPress={handleDatePress}>
                {date ? (
                  <View style={styles.pillRow}>
                    <View style={styles.pill}><Text style={styles.pillText}>{date}</Text></View>
                    <TouchableOpacity onPress={handleClearDate} style={styles.pillClear}><Text style={styles.pillClearText}>✕</Text></TouchableOpacity>
                  </View>
                ) : (
                  <Text>{t("datePlaceholder") || "Date (YYYY-MM-DD)"}</Text>
                )}
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={dateValue || new Date()}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(e: any, selected: Date | undefined) => onDatePicked(selected)}
                />
              )}
            </>
          ) : (
            <>
              {!showDatePicker ? (
                <TouchableOpacity activeOpacity={0.85} style={[styles.input, styles.pickerButton]} onPress={handleDatePress}>
                  {date ? (
                    <View style={styles.pillRow}>
                      <View style={styles.pill}><Text style={styles.pillText}>{date}</Text></View>
                      <TouchableOpacity onPress={handleClearDate} style={styles.pillClear}><Text style={styles.pillClearText}>✕</Text></TouchableOpacity>
                    </View>
                  ) : (
                    <Text>{t("datePlaceholder") || "Date (YYYY-MM-DD)"}</Text>
                  )}
                </TouchableOpacity>
              ) : (
                <TextInput ref={dateInputRef} placeholder={t('datePlaceholder') || 'YYYY-MM-DD'} value={date} onChangeText={setDate} style={styles.input} returnKeyType="done" onSubmitEditing={() => { setShowDatePicker(false); Keyboard.dismiss(); }} />
              )}
            </>
          )}

          {/* Time entry: single entry point */}
          {DateTimePicker ? (
            <>
              <TouchableOpacity style={[styles.input, styles.pickerButton]} onPress={handleTimePress}>
                {time ? (
                  <View style={styles.pillRow}>
                    <View style={styles.pill}><Text style={styles.pillText}>{time}</Text></View>
                    <TouchableOpacity onPress={handleClearTime} style={styles.pillClear}><Text style={styles.pillClearText}>✕</Text></TouchableOpacity>
                  </View>
                ) : (
                  <Text>{time || t("timePlaceholder") || "Time (e.g. 10:00 AM)"}</Text>
                )}
              </TouchableOpacity>

              {showTimePicker && (
                <DateTimePicker
                  value={dateValue || new Date()}
                  mode="time"
                  is24Hour={false}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={(e: any, selected: Date | undefined) => onTimePicked(selected)}
                />
              )}
            </>
          ) : (
            <>
              {!showTimePicker ? (
                <TouchableOpacity activeOpacity={0.85} style={[styles.input, styles.pickerButton]} onPress={handleTimePress}>
                  {time ? (
                    <View style={styles.pillRow}>
                      <View style={styles.pill}><Text style={styles.pillText}>{time}</Text></View>
                      <TouchableOpacity onPress={handleClearTime} style={styles.pillClear}><Text style={styles.pillClearText}>✕</Text></TouchableOpacity>
                    </View>
                  ) : (
                    <Text>{time || t("timePlaceholder") || "Time (e.g. 10:00 AM)"}</Text>
                  )}
                </TouchableOpacity>
              ) : (
                <TextInput ref={timeInputRef} placeholder={t('timePlaceholder') || 'HH:MM AM'} value={time} onChangeText={setTime} style={styles.input} returnKeyType="done" onSubmitEditing={() => { setShowTimePicker(false); Keyboard.dismiss(); }} />
              )}
            </>
          )}

          <TouchableOpacity activeOpacity={0.85} style={styles.button} onPress={handleAddAppointment} disabled={saving}><Text style={styles.buttonText}>{t("addAppointment") || "Add Appointment"}</Text></TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  ), [markedDates, provider, date, time, showDatePicker, showTimePicker, saving, appointments, t]);

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={header}
        ref={(ref) => { flatListRef.current = ref; }}
        data={appointments}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="none"
        contentContainerStyle={{ paddingBottom: 120 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeFile.colors.white,
    paddingVertical: 70,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: themeFile.colors.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  info: {
    textAlign: "center",
    marginBottom: 12,
    color: themeFile.colors.accent,
  },
  calendar: {
    marginBottom: 20,
    borderRadius: 12,
    overflow: "hidden",
    height: 300,
  },
  calendarWrap: {
    height: 300,
    marginBottom: 12,
  },
  form: {
    marginBottom: 20,
    backgroundColor: themeFile.colors.bg,
    padding: 16,
    borderRadius: 12,
  },
  input: {
    backgroundColor: themeFile.colors.white,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: themeFile.colors.mid,
  },
  button: {
    backgroundColor: themeFile.colors.mid,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: themeFile.colors.white,
    fontWeight: "700",
  },
  card: {
    backgroundColor: themeFile.colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  provider: {
    fontSize: 18,
    fontWeight: "600",
    color: themeFile.colors.primary,
  },
  datetime: {
    fontSize: 14,
    color: themeFile.colors.text,
    marginTop: 4,
  },
  feedbackButton: {
    backgroundColor: themeFile.colors.mid,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  feedbackSent: {
    color: themeFile.colors.accent,
    fontWeight: "600",
    marginTop: 10,
  },
  pickerButton: {
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    backgroundColor: themeFile.colors.white,
    borderWidth: 1,
    borderColor: themeFile.colors.light,
    marginBottom: 12,
  },
  inlinePicker: {
    backgroundColor: themeFile.colors.white,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: themeFile.colors.card,
    marginBottom: 12,
  },
  smallButton: {
    backgroundColor: themeFile.colors.bg,
    padding: 8,
    borderRadius: 8,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 6,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pill: {
    backgroundColor: themeFile.colors.card,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  pillText: {
    color: themeFile.colors.primary,
    fontWeight: '600',
  },
  pillClear: {
    marginLeft: 8,
    padding: 6,
    borderRadius: 16,
    backgroundColor: themeFile.colors.bg,
  },
  pillClearText: {
    color: themeFile.colors.muted,
    fontWeight: '700',
  },
  hiddenInput: {
    height: 0,
    width: 0,
    padding: 0,
    margin: 0,
  },
});