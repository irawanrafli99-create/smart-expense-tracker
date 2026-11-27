export type AccentPaletteId =
  | "indigo"
  | "emerald"
  | "ocean"
  | "sunset"
  | "amethyst";

export interface AccentPalette {
  id: AccentPaletteId;
  name: string;
  primary: string;
  hover: string;
}

export const ACCENT_PALETTES: readonly AccentPalette[] = [
  { id: "indigo", name: "Indigo Royal", primary: "#4F46E5", hover: "#4338CA" },
  { id: "emerald", name: "Emerald Cuan", primary: "#059669", hover: "#047857" },
  { id: "ocean", name: "Ocean Calm", primary: "#0284C7", hover: "#0369A1" },
  { id: "sunset", name: "Sunset Coral", primary: "#EA580C", hover: "#C2410C" },
  { id: "amethyst", name: "Amethyst Vibe", primary: "#7C3AED", hover: "#6D28D9" },
] as const;

export const VALID_ACCENT_IDS = new Set<AccentPaletteId>(
  ACCENT_PALETTES.map((palette) => palette.id)
);
