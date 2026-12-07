import type { SegmentId } from "./types.ts"

/**
 * Layer hues must not collide with semantic tokens: copper is the brand/active
 * accent, sage marks a confirmed judgment, clay marks rejection, mist is the
 * secondary series. Devices left copper and systems left sage in V2.0, which
 * read as state instead of layer; V2.1 moves devices to raspberry, design to
 * violet, systems to cyan, and brightens equipment steel blue.
 */
export const SEGMENT_COLOR: Record<SegmentId, string> = {
  equipment: "#2E5FA3",
  materials: "#B07D2B",
  devices: "#C83E5B",
  design: "#6D44B8",
  systems: "#1D828C",
}

export const COMPANY_COLOR: Record<string, string> = {
  asml: "#2E5FA3",
  amat: "#4B7EC4",
  lrcx: "#1E4278",
  kla: "#6E98D4",
  "shin-etsu": "#9A6B1F",
  sumco: "#C68F33",
  entegis: "#2F855A",
  "tokyo-ohka": "#4E6E58",
  tsmc: "#C83E5B",
  samsung: "#E06C84",
  "sk-hynix": "#D97724",
  micron: "#982640",
  nvda: "#3D8B1C",
  avgo: "#9B4DCA",
  amd: "#6D44B8",
  qcom: "#4A2E82",
  apple: "#1D828C",
  "hon-hai": "#5B6470",
  dell: "#2B6CB0",
  lenovo: "#3A7D6C",
}
