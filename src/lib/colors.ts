import type { SegmentId } from "./types.ts"

/**
 * Layer hues must not collide with semantic tokens: copper is the brand/active
 * accent, sage marks a confirmed judgment, clay marks rejection, mist is the
 * secondary series. Devices left copper and systems left sage in V2.0, which
 * read as state instead of layer; V2.1 moves devices to raspberry, design to
 * violet, systems to cyan, and brightens equipment steel blue.
 */
export const SEGMENT_COLOR: Record<SegmentId, string> = {
  equipment: "#82a0d4",
  materials: "#c4a574",
  devices: "#e0607e",
  design: "#a98ad4",
  systems: "#5fb3c9",
}

export const COMPANY_COLOR: Record<string, string> = {
  asml: "#82a0d4",
  amat: "#9db4dd",
  lrcx: "#6b82b8",
  kla: "#b3c4e6",
  "shin-etsu": "#d7c4a3",
  sumco: "#c4a574",
  entegis: "#8fbf9f",
  "tokyo-ohka": "#6f8f78",
  tsmc: "#e0607e",
  samsung: "#d98ca0",
  "sk-hynix": "#f0d3b0",
  micron: "#c44a5e",
  nvda: "#76b900",
  avgo: "#c98bb0",
  amd: "#a98ad4",
  qcom: "#8d6b9e",
  apple: "#a9c4ce",
  "hon-hai": "#d9d3c5",
  dell: "#7f97a6",
  lenovo: "#b7c9b4",
}
