export type LiteraryPhase = "assembled" | "exploded" | "reassembled";

export interface PhaseInfo {
  id: LiteraryPhase;
  roman: string;
  label: string;
  subtitle: string;
  scrollTarget: number;
}

export const SAHITYAM_PALETTE = {
  buttercream: "#FFFDF5",
  buttercreamSoft: "#FAF5E4",
  parchmentEdge: "#EFE3C6",
  aubergine: "#24112E",
  aubergineLight: "#3A1D4A",
  aubergineMuted: "#5A3D6B",
  mint: "#C6EE00",
  mintHover: "#B2D600",
  gold: "#C9A458",
  goldBright: "#E4C780",
  goldDeep: "#8E6B2E",
  ink: "#1B0B24",
} as const;

export const LITERARY_PHASES: PhaseInfo[] = [
  {
    id: "assembled",
    roman: "I",
    label: "Assembled",
    subtitle: "The bound edition rests complete — every story folded within.",
    scrollTarget: 0,
  },
  {
    id: "exploded",
    roman: "II",
    label: "Unfolded",
    subtitle: "Pages, calligraphy, and verse disperse into a living literary cosmos.",
    scrollTarget: 0.5,
  },
  {
    id: "reassembled",
    roman: "III",
    label: "Reconstructed",
    subtitle: "All ideas return cleanly to the binding, ready to be opened anew.",
    scrollTarget: 1,
  },
];
