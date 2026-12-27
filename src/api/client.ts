import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Platform } from "react-native";
import type { Provider } from "../types";

const API_PORT = 8888;
const TIMEOUT_MS = 15000;

function resolveBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (configured) return configured.replace(/\/+$/, "");
  if (Platform.OS === "web") return `http://localhost:${API_PORT}`;
  // In development the API runs on the same computer as Expo, so reuse its address.
  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host && host !== "localhost" && host !== "127.0.0.1") return `http://${host}:${API_PORT}`;
  // The Android emulator reaches the host computer through this alias.
  return `http://${Platform.OS === "android" ? "10.0.2.2" : "localhost"}:${API_PORT}`;
}

export const API_BASE_URL = resolveBaseUrl();

export class ApiError extends Error {
  constructor(public code: string, message: string, public status = 0) {
    super(message);
  }
}

const ERROR_KEYS: Record<string, string> = {
  INVALID_CREDENTIALS: "invalidCredentials",
  USERNAME_TAKEN: "usernameTaken",
  WEAK_PASSWORD: "weakPassword",
  TOO_MANY_ATTEMPTS: "tooManyAttempts",
  UNAUTHORIZED: "sessionExpired",
  NETWORK_ERROR: "networkError",
};

/** Translation key describing an error, or the given fallback key. */
export const errorKey = (err: unknown, fallback: string) =>
  (err instanceof ApiError && ERROR_KEYS[err.code]) || fallback;

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (handler: () => void) => {
  onUnauthorized = handler;
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = await AsyncStorage.getItem("userToken");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let status: number;
  let raw: string;
  try {
    const res = await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    status = res.status;
    raw = await res.text();
  } catch {
    throw new ApiError("NETWORK_ERROR", `Could not reach ${API_BASE_URL}`);
  } finally {
    clearTimeout(timer);
  }

  let data: any;
  try {
    data = raw ? JSON.parse(raw) : undefined;
  } catch {
    throw new ApiError("BAD_RESPONSE", "The server sent an unreadable response", status);
  }
  if (status >= 400) {
    // Ignore a late 401 from a session that has already been replaced.
    if (data?.code === "UNAUTHORIZED" && token && token === (await AsyncStorage.getItem("userToken"))) {
      await AsyncStorage.removeItem("userToken");
      onUnauthorized();
    }
    throw new ApiError(data?.code ?? "SERVER_ERROR", data?.message ?? "Something went wrong", status);
  }
  return data as T;
}

export type User = { id: string; username: string; language: string; healthData: string };
export type Session = { user: User; token: string };
export type VisitOutcome = "seen" | "turned_away" | "did_not_go";
export type InfoCorrect = "yes" | "no" | "not_sure";
export type WrongInfo = "phone" | "address" | "hours" | "insurance" | "languages" | "cost" | "services";
export type NewFeedback = {
  outcome: VisitOutcome;
  /** Whether the clinic's website was right. Null when the person didn't go. */
  infoCorrect: InfoCorrect | null;
  wrongInfo: WrongInfo[];
  comment: string;
};
export type Feedback = NewFeedback & { submittedAt: string };
export type Appointment = { id: string; provider: string; date: string; time: string; feedback?: Feedback | null };
export type NewAppointment = Pick<Appointment, "provider" | "date" | "time">;
export type ProviderResults = {
  total: number;
  page: number;
  limit: number;
  insuranceVerified: boolean;
  providers: Provider[];
};

export const api = {
  signup: (username: string, password: string, language: string) =>
    request<Session>("POST", "/signup", { username, password, language }),
  login: (username: string, password: string) => request<Session>("POST", "/login", { username, password }),
  logout: () => request<void>("POST", "/logout"),
  getMe: () => request<User>("GET", "/user/me"),
  updateMe: (changes: Partial<Omit<User, "id">> & { password?: string }) => request<User>("PUT", "/user/me", changes),
  deleteMe: () => request<void>("DELETE", "/user/me"),
  listAppointments: () => request<Appointment[]>("GET", "/appointments"),
  createAppointment: (appt: NewAppointment) => request<Appointment>("POST", "/appointments", appt),
  sendFeedback: (appointmentId: string, feedback: NewFeedback) =>
    request<Appointment>("PUT", `/appointments/${appointmentId}/feedback`, feedback),
  searchProviders: (filters: { specialty: string; location: string; insurance: string }, page = 1) =>
    request<ProviderResults>("GET", `/providers?${toQuery({ ...filters, page: String(page) })}`),
};

const toQuery = (params: Record<string, string>) =>
  Object.entries(params)
    .filter(([, value]) => value.trim())
    .map(([key, value]) => `${key}=${encodeURIComponent(value.trim())}`)
    .join("&");
