/* GENERATED FROM tokens.json -- DO NOT EDIT. Run scripts/build-tokens.mjs. */
// Portable design tokens (colors as hex). Web consumes the theme via
// src/index.css; mobile (Expo) and any other platform import this object so the
// whole product shares one source of truth.
export const tokens = {
  "color": {
    "light": {
      "background": "#f6f4ee",
      "foreground": "#141d2e",
      "border": "#e0dbd1",
      "card": "#fdfdfb",
      "cardForeground": "#141d2e",
      "popover": "#fdfdfb",
      "popoverForeground": "#141d2e",
      "primary": "#1e4fa9",
      "primaryForeground": "#fcfbf8",
      "secondary": "#ede8de",
      "secondaryForeground": "#141d2e",
      "muted": "#eeeae2",
      "mutedForeground": "#5e6778",
      "accent": "#f9eedc",
      "accentForeground": "#6c4013",
      "destructive": "#b43f2d",
      "destructiveForeground": "#fcfbf8",
      "input": "#d5cec3",
      "ring": "#1e4fa9",
      "chart1": "#1e4fa9",
      "chart2": "#da962b",
      "chart3": "#b43f2d",
      "chart4": "#3a786e",
      "chart5": "#69568f",
      "sidebar": "#f3efe8",
      "sidebarForeground": "#141d2e",
      "sidebarBorder": "#e0dbd1",
      "sidebarPrimary": "#1e4fa9",
      "sidebarPrimaryForeground": "#fcfbf8",
      "sidebarAccent": "#ede8de",
      "sidebarAccentForeground": "#141d2e",
      "sidebarRing": "#1e4fa9"
    },
    "dark": {
      "background": "#0d121c",
      "foreground": "#f1ede4",
      "border": "#242a38",
      "card": "#131825",
      "cardForeground": "#f1ede4",
      "popover": "#151b28",
      "popoverForeground": "#f1ede4",
      "primary": "#5a92ed",
      "primaryForeground": "#0d121c",
      "secondary": "#202532",
      "secondaryForeground": "#f1ede4",
      "muted": "#1e232f",
      "mutedForeground": "#aca59a",
      "accent": "#40321c",
      "accentForeground": "#f0c375",
      "destructive": "#ce4f3b",
      "destructiveForeground": "#fcfbf8",
      "input": "#30384b",
      "ring": "#5a92ed",
      "chart1": "#5a92ed",
      "chart2": "#ebaf47",
      "chart3": "#da614e",
      "chart4": "#4db2a2",
      "chart5": "#a894d1",
      "sidebar": "#111622",
      "sidebarForeground": "#f1ede4",
      "sidebarBorder": "#242a38",
      "sidebarPrimary": "#5a92ed",
      "sidebarPrimaryForeground": "#0d121c",
      "sidebarAccent": "#202532",
      "sidebarAccentForeground": "#f1ede4",
      "sidebarRing": "#5a92ed"
    }
  },
  "fontFamily": {
    "sans": [
      "IBM Plex Sans",
      "sans-serif"
    ],
    "serif": [
      "Bricolage Grotesque",
      "sans-serif"
    ],
    "mono": [
      "IBM Plex Mono",
      "monospace"
    ]
  },
  "radius": "0.5rem",
  "spacing": "0.25rem"
} as const;

export type Tokens = typeof tokens;
export default tokens;
