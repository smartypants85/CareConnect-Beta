import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, Appointment, Feedback } from "../api/client";
import { APPOINTMENTS_CACHE_KEY, FEEDBACK_DISMISSED_KEY } from "../api/session";
import FeedbackForm from "./FeedbackForm";
import { nextToAsk } from "./timing";

type FeedbackContextValue = {
  /** Opens the form for one appointment. */
  askAbout: (appt: Appointment) => void;
  /** Feedback sent since the app opened, by appointment id. */
  sent: Record<string, Feedback>;
};

const FeedbackContext = createContext<FeedbackContextValue>({ askAbout: () => {}, sent: {} });
export const useFeedback = () => useContext(FeedbackContext);

const readList = async (key: string) => JSON.parse((await AsyncStorage.getItem(key)) ?? "[]");

async function loadAppointments(): Promise<Appointment[]> {
  try {
    return await api.listAppointments();
  } catch {
    return readList(APPOINTMENTS_CACHE_KEY);
  }
}

/** Asks about a recent visit when the app opens or comes back to the front. */
export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<Appointment | null>(null);
  const [sent, setSent] = useState<Record<string, Feedback>>({});
  const sentRef = useRef(sent);
  sentRef.current = sent;

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const [appointments, dismissed] = await Promise.all([loadAppointments(), readList(FEEDBACK_DISMISSED_KEY)]);
        const due = nextToAsk(appointments, [...dismissed, ...Object.keys(sentRef.current)], Date.now());
        // Never replace a form the person is already filling in.
        if (mounted && due) setCurrent((open) => open ?? due);
      } catch (err) {
        console.warn("Could not check for visits to ask about", err);
      }
    };
    check();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  const close = useCallback(async () => {
    const appt = current;
    setCurrent(null);
    if (!appt || sentRef.current[appt.id]) return;
    try {
      const dismissed: string[] = await readList(FEEDBACK_DISMISSED_KEY);
      if (!dismissed.includes(appt.id)) {
        await AsyncStorage.setItem(FEEDBACK_DISMISSED_KEY, JSON.stringify([...dismissed, appt.id]));
      }
    } catch (err) {
      console.warn("Could not remember that feedback was put off", err);
    }
  }, [current]);

  const handleSent = useCallback((appt: Appointment) => {
    const { feedback } = appt;
    if (feedback) setSent((all) => ({ ...all, [appt.id]: feedback }));
  }, []);

  const value = useMemo(() => ({ askAbout: setCurrent, sent }), [sent]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {current && <FeedbackForm key={current.id} appointment={current} onSent={handleSent} onClose={close} />}
    </FeedbackContext.Provider>
  );
}
