import React, { createContext, useContext, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { VariableContextProvider } from "nativewind";
import { THEMES, ThemeName } from "@/theme/themes";

export type ThemeMode = "dark" | "light";
export type ThemePreference = "system" | ThemeMode;

export interface ThemeFamily {
  id: string;
  label: string;
  color: string;
  isFree: boolean;
}

export const THEME_FAMILIES: ThemeFamily[] = [
  { id: "default", label: "Default (Purple)", color: "#9D5CFA", isFree: true },
  { id: "gruvbox", label: "Gruvbox", color: "#d3869b", isFree: true },
  // { id: "nord", label: "Nord (Icy)", color: "#88C0D0", isFree: true },
  // { id: "dracula", label: "Dracula", color: "#bd93f9", isFree: false },
  // { id: "everforest", label: "Everforest", color: "#a7c080", isFree: false },
  // { id: "crimson", label: "Crimson", color: "#e63946", isFree: false },
  // { id: "solar", label: "Solar", color: "#e9c46a", isFree: false },
  // { id: "ocean", label: "Ocean", color: "#0ea5e9", isFree: false },
];

const STORAGE_KEYS = {
  FAMILY: "yumetunes-theme-family",
  MODE: "yumetunes-theme-mode",
};

interface ThemeContextValue {
  themeFamily: string;
  setThemeFamily: (family: string) => void;
  themePreference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => void;
  themeMode: ThemeMode; // always resolved to "dark" or "light"
  toggleThemeMode: () => void;
  themeFamilies: ThemeFamily[];
  colors: Record<string, string>;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const systemScheme = useColorScheme();
  const [themeFamily, setThemeFamilyState] = useState<string>("default");
  const [themePreference, setThemePreferenceState] =
    useState<ThemePreference>("system");

  // Hydrate saved theme from device storage on startup
  useEffect(() => {
    const loadSavedTheme = async () => {
      try {
        const [savedFamily, savedMode] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.FAMILY),
          AsyncStorage.getItem(STORAGE_KEYS.MODE),
        ]);
        if (savedFamily) setThemeFamilyState(savedFamily);
        if (
          savedMode === "system" ||
          savedMode === "dark" ||
          savedMode === "light"
        ) {
          setThemePreferenceState(savedMode);
        }
      } catch (err) {
        console.warn("Failed to load theme preference:", err);
      }
    };
    loadSavedTheme();
  }, []);

  const setThemeFamily = (family: string) => {
    setThemeFamilyState(family);
    AsyncStorage.setItem(STORAGE_KEYS.FAMILY, family).catch(() => {});
  };

  const setThemePreference = (pref: ThemePreference) => {
    setThemePreferenceState(pref);
    AsyncStorage.setItem(STORAGE_KEYS.MODE, pref).catch(() => {});
  };

  // Resolve "system" to the phone's current scheme (fallback to "dark" if null)
  const themeMode: ThemeMode =
    themePreference === "system"
      ? systemScheme === "light"
        ? "light"
        : "dark"
      : themePreference;

  // Quick toggle flips from whatever is currently displayed
  const toggleThemeMode = () => {
    const next: ThemeMode = themeMode === "dark" ? "light" : "dark";
    setThemePreference(next);
  };

  const activeKey = `${themeFamily}-${themeMode}` as ThemeName;
  const fallbackKey = `default-${themeMode}` as ThemeName;
  const colors = THEMES[activeKey] ?? THEMES[fallbackKey];

  return (
    <ThemeContext.Provider
      value={{
        themeFamily,
        setThemeFamily,
        themePreference,
        setThemePreference,
        themeMode,
        toggleThemeMode,
        themeFamilies: THEME_FAMILIES,
        colors,
      }}
    >
      <VariableContextProvider value={colors}>
        <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
        {children}
      </VariableContextProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};