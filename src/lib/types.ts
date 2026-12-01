export type SegmentId = "equipment" | "materials" | "devices" | "design" | "systems"

export type PointKind = "reported" | "derived" | "proxy"

export interface UsdBridge {
  nativePerUsd: number
  kind: PointKind
  note: string
}

export interface Point {
  axisYear: number
  fiscalYear: number
  periodEnd: string
  fiscalLabel: string
  value: number
  kind: PointKind
  source: string
  note?: string
  usdBridge?: UsdBridge
}

export interface Metric {
  id: string
  unit: string
  definition: string
  gap: string | null
  points: Point[]
}

export interface Anchor {
  label: string
  value: string
  source: string
  caution: string
}

export interface Company {
  id: string
  name: string
  nameZh: string
  ticker: string
  segment: SegmentId
  role: string
  exposure: string
  windowNote: string | null
  poolBasis: "grossProfit" | "operatingProfit"
  risks: string[]
  anchors: Anchor[]
  metrics: Metric[]
}

export interface Segment {
  id: SegmentId
  nameZh: string
  nameEn: string
  summary: string
  profitChange: string[]
  capacityRhythm: string[]
  risks: string[]
  leftOut: string
}

export interface Gap {
  topic: string
  detail: string
}

export interface ScenarioSegment {
  elasticity: number
  rationale: string
}

export interface ScenarioSpec {
  id: string
  label: string
  disclaimer: string
  shockMinPct: number
  shockMaxPct: number
  shockStepPct: number
  segments: Record<SegmentId, ScenarioSegment>
}

export interface JudgmentInput {
  key: string
  label: string
  unit: string
  hint: string
}

export interface JudgmentSpec {
  id: "inventory-sequence" | "capex-inflection" | "margin-path"
  title: string
  titleEn: string
  verificationDate: string
  claim: string
  notClaimed: string[]
  observedBasis: string[]
  rule: string
  inputs: JudgmentInput[]
  skInventory2025MillionKrw?: number
  sumcoCapex2024OkuJpy?: number
  tsmcCapex2025UsdBn?: number
  marginLowerExclusive?: number
  marginUpperExclusive?: number
}

export interface ChainMeta {
  chainId: string
  chainNameZh: string
  chainNameEn: string
  compiledAt: string
  vintage: string
  alignment: string
  notInScope: string[]
  panelExpanded?: string
  /**
   * Data-contract version of this packet, independent of the sealed compile date.
   * Bumped when the schema changes shape (v1: three layers; v2: five layers).
   */
  schemaVersion?: number
  /**
   * Identity of this data snapshot for export traceability. Changes when the packet
   * contents are updated; the sealed compile date does not move with it.
   */
  snapshotId?: string
  /** SHA-256 of the canonical packet with the digest field itself blanked. */
  digest?: string
}

export interface ChainFile {
  meta: ChainMeta
  gaps: Gap[]
  segments: Segment[]
  companies: Company[]
  scenario: ScenarioSpec
  judgments: JudgmentSpec[]
}

export type VerdictStatus = "pending" | "incomplete" | "confirmed" | "rejected"

export interface Verdict {
  status: VerdictStatus
  detail: string
}
