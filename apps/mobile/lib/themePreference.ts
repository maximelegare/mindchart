import { Appearance } from "react-native";
import { colorScheme as nativewindColorScheme } from "nativewind";
import { setItem } from "@/lib/storage";

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedColorScheme = "light" | "dark";

type Listener = () => void;

const FORCED_THEME: ResolvedColorScheme = "dark";

let preference: ThemePreference = FORCED_THEME;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function resolveThemePreference(
  _pref: ThemePreference = preference
): ResolvedColorScheme {
  return "dark";
}

export function getThemePreference() {
  return preference;
}

export function subscribeThemePreference(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Persist dark theme and notify the app. Light is not offered yet. */
export function setThemePreference(_next?: ThemePreference) {
  preference = FORCED_THEME;
  setItem("theme", FORCED_THEME);

  try {
    nativewindColorScheme.set(FORCED_THEME);
  } catch (error) {
    console.warn("NativeWind setColorScheme failed:", error);
  }

  Appearance.setColorScheme(FORCED_THEME);
  emit();
}
