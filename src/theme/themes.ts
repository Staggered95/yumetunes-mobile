export type ThemeName =
  | "default-dark"
  | "default-light"
  | "gruvbox-dark"
  | "gruvbox-light";

export const THEMES: Record<ThemeName, Record<string, string>> = {
  "default-dark": {
    "--bg-primary": "#0f0f1a",
    "--bg-secondary": "#181828",
    "--bg-hover": "#22223a",
    "--bg-active": "#2a2a44",
    "--txt-primary": "#F2F2F5",
    "--txt-secondary": "#A8A8C7",
    "--txt-muted": "#6F6F89",
    "--acc-primary": "#9D5CFA",
    "--acc-secondary": "#E056FD",
    "--acc-tertiary": "#58E1FA",
    "--acc-hover": "#b47bff",
    "--acc-active": "#7A3EF5",
    "--stat-success": "#4ADE80",
    "--stat-error": "#F87171",
    "--stat-warning": "#FACC15",
    "--bdr": "#2E2E46",
    "--bdr-hover": "#3A3A5A",
  },
  "default-light": {
    "--bg-primary": "#F3F4F6",
    "--bg-secondary": "#FFFFFF",
    "--bg-hover": "#E5E7EB",
    "--bg-active": "#D1D5DB",
    "--txt-primary": "#111827",
    "--txt-secondary": "#4B5563",
    "--txt-muted": "#9CA3AF",
    "--acc-primary": "#9D5CFA",
    "--acc-secondary": "#E056FD",
    "--acc-tertiary": "#58E1FA",
    "--acc-hover": "#8A4AE1",
    "--acc-active": "#6B34D6",
    "--stat-success": "#16A34A",
    "--stat-error": "#DC2626",
    "--stat-warning": "#D97706",
    "--bdr": "#E5E7EB",
    "--bdr-hover": "#D1D5DB",
  },
  "gruvbox-dark": {
    "--bg-primary": "#282828",
    "--bg-secondary": "#3c3836",
    "--bg-hover": "#504945",
    "--bg-active": "#665c54",
    "--txt-primary": "#ebdbb2",
    "--txt-secondary": "#a89984",
    "--txt-muted": "#928374",
    "--acc-primary": "#d3869b",
    "--acc-secondary": "#fe8019",
    "--acc-tertiary": "#8ec07c",
    "--acc-hover": "#e2a6b7",
    "--acc-active": "#b16286",
    "--stat-success": "#b8bb26",
    "--stat-error": "#cc241d",
    "--stat-warning": "#fabd2f",
    "--bdr": "#504945",
    "--bdr-hover": "#665c54",
  },
  "gruvbox-light": {
    "--bg-primary": "#fbf1c7",
    "--bg-secondary": "#ebdbb2",
    "--bg-hover": "#d5c4a1",
    "--bg-active": "#bdae93",
    "--txt-primary": "#3c3836",
    "--txt-secondary": "#504945",
    "--txt-muted": "#7c6f64",
    "--acc-primary": "#8f3f71",
    "--acc-secondary": "#af3a03",
    "--acc-tertiary": "#427b58",
    "--acc-hover": "#b16286",
    "--acc-active": "#682f51",
    "--stat-success": "#79740e",
    "--stat-error": "#9d0006",
    "--stat-warning": "#b57614",
    "--bdr": "#d5c4a1",
    "--bdr-hover": "#bdae93",
  },
};

const hexToRgbChannels = (hex: string): string => {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return `${(num >> 16) & 255} ${(num >> 8) & 255} ${num & 255}`;
};

// Pre-computed once at startup for NativeWind opacity modifiers (e.g. text-text-primary/20)
export const THEME_VARS = Object.fromEntries(
  Object.entries(THEMES).map(([themeName, vars]) => [
    themeName,
    Object.fromEntries(
      Object.entries(vars).map(([key, hex]) => [key, hexToRgbChannels(hex)])
    ),
  ])
) as Record<ThemeName, Record<string, string>>;