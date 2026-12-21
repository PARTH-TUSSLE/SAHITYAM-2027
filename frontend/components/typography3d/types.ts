export type TypographyPhase = "assembled" | "exploded" | "reassembled";

export interface TypographyPhaseInfo {
  id: TypographyPhase;
  roman: string;
  label: string;
  scrollTarget: number;
}

export const BRAND_PALETTE = {
  buttercream: "#FFFDF5",
  buttercreamSoft: "#FAF5E4",
  alabaster: "#F6EFE0",
  aubergine: "#24112E",
  aubergineDeep: "#180A20",
  aubergineLight: "#3A1D4A",
  aubergineMuted: "#5A3D6B",
  mint: "#C6EE00",
  mintHover: "#B2D600",
  brass: "#CAA458",
  brassBright: "#E6CB88",
  brassDeep: "#8E6B2E",
} as const;

export const TYPOGRAPHY_PHASES: TypographyPhaseInfo[] = [
  { id: "assembled", roman: "I", label: "Sculpture", scrollTarget: 0 },
  { id: "exploded", roman: "II", label: "Deconstructed", scrollTarget: 0.5 },
  { id: "reassembled", roman: "III", label: "Reformed", scrollTarget: 1 },
];
