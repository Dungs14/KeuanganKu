export interface BackgroundThemePreset {
  id: string;
  label: string;
  /** CSS value for background property (color or gradient) */
  background: string;
  /** Solid fallback color for theme/preview */
  baseColor: string;
  /** Small badge description */
  category: "netral" | "pastel" | "warna-warni";
}

export interface AccentThemePreset {
  id: string;
  label: string;
  previewHex: string;
  gradFrom: string;
  gradVia: string;
  gradTo: string;
  fabShadow: string;
  /** RGB channel strings ("r g b") for Tailwind opacity support */
  shades: Record<
    "50" | "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900" | "950",
    string
  >;
}

export const ACCENT_THEMES: AccentThemePreset[] = [
  {
    id: "emerald",
    label: "Hijau Emerald",
    previewHex: "#059669",
    gradFrom: "#047857",
    gradVia: "#059669",
    gradTo: "#0f766e",
    fabShadow:
      "0 10px 25px -5px rgba(5, 150, 105, 0.45), 0 4px 10px -2px rgba(5, 150, 105, 0.25)",
    shades: {
      50: "236 253 245",
      100: "209 250 229",
      200: "167 243 208",
      300: "110 231 183",
      400: "52 211 153",
      500: "16 185 129",
      600: "5 150 105",
      700: "4 120 87",
      800: "6 95 70",
      900: "6 78 59",
      950: "2 44 34",
    },
  },
  {
    id: "ocean",
    label: "Biru Ocean",
    previewHex: "#0284c7",
    gradFrom: "#0369a1",
    gradVia: "#0284c7",
    gradTo: "#4f46e5",
    fabShadow:
      "0 10px 25px -5px rgba(2, 132, 199, 0.45), 0 4px 10px -2px rgba(2, 132, 199, 0.25)",
    shades: {
      50: "240 249 255",
      100: "224 242 254",
      200: "186 230 253",
      300: "125 211 252",
      400: "56 189 248",
      500: "14 165 233",
      600: "2 132 199",
      700: "3 105 161",
      800: "7 89 133",
      900: "12 74 110",
      950: "8 47 73",
    },
  },
  {
    id: "indigo",
    label: "Indigo",
    previewHex: "#4f46e5",
    gradFrom: "#4338ca",
    gradVia: "#4f46e5",
    gradTo: "#7c3aed",
    fabShadow:
      "0 10px 25px -5px rgba(79, 70, 229, 0.45), 0 4px 10px -2px rgba(79, 70, 229, 0.25)",
    shades: {
      50: "238 242 255",
      100: "224 231 255",
      200: "199 210 254",
      300: "165 180 252",
      400: "129 140 248",
      500: "99 102 241",
      600: "79 70 229",
      700: "67 56 202",
      800: "55 48 163",
      900: "49 46 129",
      950: "30 27 75",
    },
  },
  {
    id: "purple",
    label: "Ungu Lavender",
    previewHex: "#9333ea",
    gradFrom: "#7e22ce",
    gradVia: "#9333ea",
    gradTo: "#c026d3",
    fabShadow:
      "0 10px 25px -5px rgba(147, 51, 234, 0.45), 0 4px 10px -2px rgba(147, 51, 234, 0.25)",
    shades: {
      50: "250 245 255",
      100: "243 232 255",
      200: "233 213 255",
      300: "216 180 254",
      400: "192 132 252",
      500: "168 85 247",
      600: "147 51 234",
      700: "126 34 206",
      800: "107 33 168",
      900: "88 28 135",
      950: "59 7 100",
    },
  },
  {
    id: "pink",
    label: "Pink Sakura",
    previewHex: "#db2777",
    gradFrom: "#be185d",
    gradVia: "#db2777",
    gradTo: "#f43f5e",
    fabShadow:
      "0 10px 25px -5px rgba(219, 39, 119, 0.45), 0 4px 10px -2px rgba(219, 39, 119, 0.25)",
    shades: {
      50: "253 242 248",
      100: "252 231 243",
      200: "251 207 232",
      300: "249 168 212",
      400: "244 114 182",
      500: "236 72 153",
      600: "219 39 119",
      700: "190 24 93",
      800: "157 23 77",
      900: "131 24 67",
      950: "80 7 36",
    },
  },
  {
    id: "rose",
    label: "Merah Rose",
    previewHex: "#e11d48",
    gradFrom: "#be123c",
    gradVia: "#e11d48",
    gradTo: "#f97316",
    fabShadow:
      "0 10px 25px -5px rgba(225, 29, 72, 0.45), 0 4px 10px -2px rgba(225, 29, 72, 0.25)",
    shades: {
      50: "255 241 242",
      100: "255 228 230",
      200: "254 205 211",
      300: "253 164 175",
      400: "251 113 133",
      500: "244 63 94",
      600: "225 29 72",
      700: "190 18 60",
      800: "159 18 57",
      900: "136 19 55",
      950: "76 5 25",
    },
  },
  {
    id: "orange",
    label: "Oranye Senja",
    previewHex: "#ea580c",
    gradFrom: "#c2410c",
    gradVia: "#ea580c",
    gradTo: "#f59e0b",
    fabShadow:
      "0 10px 25px -5px rgba(234, 88, 12, 0.45), 0 4px 10px -2px rgba(234, 88, 12, 0.25)",
    shades: {
      50: "255 247 237",
      100: "255 237 213",
      200: "254 215 170",
      300: "253 186 116",
      400: "251 146 60",
      500: "249 115 22",
      600: "234 88 12",
      700: "194 65 12",
      800: "154 52 12",
      900: "124 45 18",
      950: "67 20 7",
    },
  },
  {
    id: "teal",
    label: "Tosca Teal",
    previewHex: "#0d9488",
    gradFrom: "#0f766e",
    gradVia: "#0d9488",
    gradTo: "#0284c7",
    fabShadow:
      "0 10px 25px -5px rgba(13, 148, 136, 0.45), 0 4px 10px -2px rgba(13, 148, 136, 0.25)",
    shades: {
      50: "240 253 250",
      100: "204 251 241",
      200: "153 246 228",
      300: "94 234 212",
      400: "45 212 191",
      500: "20 184 166",
      600: "13 148 136",
      700: "15 118 110",
      800: "17 94 89",
      900: "19 78 74",
      950: "4 47 46",
    },
  },
  {
    id: "slate",
    label: "Gelap Elegan",
    previewHex: "#334155",
    gradFrom: "#0f172a",
    gradVia: "#1e293b",
    gradTo: "#334155",
    fabShadow:
      "0 10px 25px -5px rgba(30, 41, 59, 0.45), 0 4px 10px -2px rgba(30, 41, 59, 0.25)",
    shades: {
      50: "248 250 252",
      100: "241 245 249",
      200: "226 232 240",
      300: "203 213 225",
      400: "148 163 184",
      500: "100 116 139",
      600: "71 85 105",
      700: "51 65 85",
      800: "30 41 59",
      900: "15 23 42",
      950: "2 6 23",
    },
  },
];

export const BACKGROUND_THEMES: BackgroundThemePreset[] = [
  {
    id: "default",
    label: "Netral Segar",
    background: "#f4f6f5",
    baseColor: "#f4f6f5",
    category: "netral",
  },
  {
    id: "cream",
    label: "Krem Hangat",
    background: "#faf6f0",
    baseColor: "#faf6f0",
    category: "netral",
  },
  {
    id: "slate",
    label: "Abu Modern",
    background: "#f1f5f9",
    baseColor: "#f1f5f9",
    category: "netral",
  },
  {
    id: "mint",
    label: "Mint Segar",
    background: "linear-gradient(135deg, #d1fae5 0%, #ecfdf5 45%, #cffafe 100%)",
    baseColor: "#d1fae5",
    category: "pastel",
  },
  {
    id: "ocean",
    label: "Biru Laut",
    background: "linear-gradient(135deg, #e0f2fe 0%, #dbeafe 50%, #ede9fe 100%)",
    baseColor: "#dbeafe",
    category: "pastel",
  },
  {
    id: "sakura",
    label: "Sakura Pink",
    background: "linear-gradient(135deg, #fce7f3 0%, #ffe4e6 50%, #fef3c7 100%)",
    baseColor: "#fce7f3",
    category: "pastel",
  },
  {
    id: "lavender",
    label: "Lavender",
    background: "linear-gradient(135deg, #ede9fe 0%, #fae8ff 50%, #e0f2fe 100%)",
    baseColor: "#ede9fe",
    category: "pastel",
  },
  {
    id: "sunset",
    label: "Senja Peach",
    background: "linear-gradient(135deg, #ffedd5 0%, #fee2e2 50%, #fce7f3 100%)",
    baseColor: "#ffedd5",
    category: "pastel",
  },
  {
    id: "sunshine",
    label: "Kuning Ceria",
    background: "linear-gradient(135deg, #fef9c3 0%, #ffedd5 55%, #fef3c7 100%)",
    baseColor: "#fef9c3",
    category: "pastel",
  },
  {
    id: "rainbow",
    label: "Pelangi Pastel",
    background:
      "linear-gradient(135deg, #fce7f3 0%, #fef9c3 28%, #dcfce7 55%, #dbeafe 78%, #f3e8ff 100%)",
    baseColor: "#fce7f3",
    category: "warna-warni",
  },
  {
    id: "aurora",
    label: "Aurora",
    background:
      "linear-gradient(135deg, #ccfbf1 0%, #e0f2fe 35%, #e0e7ff 68%, #fae8ff 100%)",
    baseColor: "#ccfbf1",
    category: "warna-warni",
  },
  {
    id: "candy",
    label: "Permen Warna",
    background:
      "linear-gradient(135deg, #fbcfe8 0%, #fde68a 38%, #a5f3fc 75%, #ddd6fe 100%)",
    baseColor: "#fbcfe8",
    category: "warna-warni",
  },
];

export const DEFAULT_APP_NAME = "KeuanganKu";
export const DEFAULT_APP_ICON = "wallet";
export const DEFAULT_BG_THEME = "default";
export const DEFAULT_ACCENT_THEME = "emerald";
export const DEFAULT_CUSTOM_BG_COLOR = "#e0f2fe";

export interface AppPreferences {
  displayName: string;
  appIcon: string;
  accentThemeId: string;
  bgThemeId: string;
  customBgColor: string;
  /** Peta id dompet -> nama ikon kustom */
  walletIcons: Record<string, string>;
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  displayName: DEFAULT_APP_NAME,
  appIcon: DEFAULT_APP_ICON,
  accentThemeId: DEFAULT_ACCENT_THEME,
  bgThemeId: DEFAULT_BG_THEME,
  customBgColor: DEFAULT_CUSTOM_BG_COLOR,
  walletIcons: {},
};

export const PREFERENCES_STORAGE_KEY = "keuangan-pribadi-prefs";

export function resolveBackgroundStyle(prefs: AppPreferences): {
  background: string;
  baseColor: string;
} {
  if (prefs.bgThemeId === "custom" && /^#[0-9a-fA-F]{6}$/.test(prefs.customBgColor)) {
    return {
      background: prefs.customBgColor,
      baseColor: prefs.customBgColor,
    };
  }
  const preset = BACKGROUND_THEMES.find((t) => t.id === prefs.bgThemeId);
  if (preset) {
    return { background: preset.background, baseColor: preset.baseColor };
  }
  return { background: "#f4f6f5", baseColor: "#f4f6f5" };
}

export function resolveAccentTheme(accentThemeId: string): AccentThemePreset {
  return ACCENT_THEMES.find((t) => t.id === accentThemeId) ?? ACCENT_THEMES[0];
}

export function loadPreferences(): AppPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    return {
      displayName:
        typeof parsed.displayName === "string" && parsed.displayName.trim()
          ? parsed.displayName.trim().slice(0, 40)
          : DEFAULT_APP_NAME,
      appIcon:
        typeof parsed.appIcon === "string" && parsed.appIcon.trim()
          ? parsed.appIcon.trim()
          : DEFAULT_APP_ICON,
      accentThemeId:
        typeof parsed.accentThemeId === "string" &&
        ACCENT_THEMES.some((t) => t.id === parsed.accentThemeId)
          ? parsed.accentThemeId
          : DEFAULT_ACCENT_THEME,
      bgThemeId:
        typeof parsed.bgThemeId === "string" && parsed.bgThemeId.trim()
          ? parsed.bgThemeId.trim()
          : DEFAULT_BG_THEME,
      customBgColor:
        typeof parsed.customBgColor === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.customBgColor)
          ? parsed.customBgColor
          : DEFAULT_CUSTOM_BG_COLOR,
      walletIcons:
        parsed.walletIcons && typeof parsed.walletIcons === "object"
          ? parsed.walletIcons
          : {},
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export function applyPreferencesToDocument(prefs: AppPreferences): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const { background, baseColor } = resolveBackgroundStyle(prefs);
  root.style.setProperty("--app-bg", background);
  root.style.setProperty("--app-bg-color", baseColor);

  const accent = resolveAccentTheme(prefs.accentThemeId);
  (Object.entries(accent.shades) as [string, string][]).forEach(([step, rgb]) => {
    root.style.setProperty(`--brand-${step}`, rgb);
  });
  root.style.setProperty("--brand-grad-from", accent.gradFrom);
  root.style.setProperty("--brand-grad-via", accent.gradVia);
  root.style.setProperty("--brand-grad-to", accent.gradTo);
  root.style.setProperty("--brand-fab-shadow", accent.fabShadow);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", accent.previewHex);
  }

  const titleName = prefs.displayName.trim() || DEFAULT_APP_NAME;
  document.title = `${titleName} — Catatan Keuangan Pribadi`;
}
