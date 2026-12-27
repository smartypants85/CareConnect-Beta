import type { Appointment } from "../api/client";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** How long after an appointment starts before the app asks how it went. */
export const ASK_AFTER_MS = 2 * HOUR;
/** Older appointments can still be reviewed from the list, but the app doesn't bring them up. */
const ASK_WITHIN_MS = 14 * DAY;

/** When the appointment starts, in the phone's time zone. Undefined if the date or time can't be read. */
export function startTime({ date, time }: Pick<Appointment, "date" | "time">): number | undefined {
  const d = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const t = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!d || !t) return undefined;
  let hour = Number(t[1]);
  const half = t[3]?.toUpperCase();
  if (half === "PM" && hour < 12) hour += 12;
  if (half === "AM" && hour === 12) hour = 0;
  return new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3]), hour, Number(t[2])).getTime();
}

export function hasStarted(appt: Appointment, now: number): boolean {
  const start = startTime(appt);
  return start !== undefined && start <= now;
}

/** The most recent appointment that is due for feedback and hasn't been answered or put off. */
export function nextToAsk(appointments: Appointment[], dismissed: string[], now: number): Appointment | undefined {
  let latest: { appt: Appointment; start: number } | undefined;
  for (const appt of appointments) {
    const start = startTime(appt);
    if (start === undefined || appt.feedback || dismissed.includes(appt.id)) continue;
    const age = now - start;
    if (age < ASK_AFTER_MS || age > ASK_WITHIN_MS) continue;
    if (!latest || start > latest.start) latest = { appt, start };
  }
  return latest?.appt;
}
