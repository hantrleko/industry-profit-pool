import { latestPoint, metricOf, poolRow, sumPool, toUsd, yoyRatio } from "./analytics.ts"
import { profitIndex, shockedUsd } from "./scenario.ts"
import type { ChainFile, SegmentId } from "./types.ts"

export type ElasticityProfile = Partial<Record<SegmentId, number>>

export type ApplicationScenarioId = "mid-cycle" | "late-capacity" | "bullwhip" | "ai-divergence"

export interface ApplicationScenario {
  id: ApplicationScenarioId
  shockPct: number
  /** Asymmetric transmission fixtures override the per-layer elasticity. Simple packs omit it. */
  profiles?: ElasticityProfile
}

/**
 * Named teaching fixtures. The two simple packs only preset the demand shock already on the
 * slider. The two transmission fixtures also reshape per-layer elasticity, to show how one demand
 * shock travels unevenly up the chain. They are teaching parameters, never regressions.
 */
export const APPLICATION_SCENARIOS: readonly ApplicationScenario[] = [
  { id: "mid-cycle", shockPct: 10 },
  { id: "late-capacity", shockPct: -10 },
  {
    id: "bullwhip",
    shockPct: -15,
    profiles: { equipment: 1.9, materials: 1.5, devices: 1.1, design: 1.4, systems: 0.35 },
  },
  {
    id: "ai-divergence",
    shockPct: 15,
    profiles: { equipment: 1.7, materials: 1.1, devices: 2.1, design: 2.6, systems: -0.4 },
  },
] as const

export const COMPARE_SLOTS = ["slider", "mid-cycle", "late-capacity", "bullwhip", "ai-divergence"] as const

export type CompareSlot = (typeof COMPARE_SLOTS)[number]

export const TEACHING_MARK = {
  zh: "教学 / 应用夹具，不是预测",
  en: "Teaching / application fixture, not a forecast",
} as const

const OBSERVED_ANCHORS = [
  { companyId: "tsmc", metricId: "capex" },
  { companyId: "sk-hynix", metricId: "inventory" },
  { companyId: "dell", metricId: "inventory" },
] as const

export interface ObservedAnchor {
  companyId: string
  metricId: "capex" | "inventory"
  ratio: number | null
  fromLabel: string | null
  toLabel: string | null
}

export interface ScenarioHeadline {
  slot: CompareSlot
  shockPct: number
  indexes: Record<SegmentId, number>
  grossObservedUsdMillion: number | null
  grossScenarioUsdMillion: number | null
  operatingObservedUsdMillion: number | null
  operatingScenarioUsdMillion: number | null
  capexObservedUsdMillion: number | null
  capexCompanyCount: number
  capacityPointCount: number
  ordersPointCount: number
  anchors: ObservedAnchor[]
  elasticities: Record<SegmentId, number>
}

export function applicationScenario(id: ApplicationScenarioId): ApplicationScenario {
  const found = APPLICATION_SCENARIOS.find((item) => item.id === id)
  if (!found) throw new Error(`Unknown application scenario: ${id}`)
  return found
}

export function shockForSlot(slot: CompareSlot, sliderShock: number): number {
  if (slot === "slider") return sliderShock
  return applicationScenario(slot).shockPct
}

export function isCompareSlot(value: string): value is CompareSlot {
  return (COMPARE_SLOTS as readonly string[]).includes(value)
}

export function slotMessageKey(
  slot: CompareSlot,
): "compareSlider" | "scenarioMidName" | "scenarioLateName" | "scenarioBullwhipName" | "scenarioAiName" {
  if (slot === "slider") return "compareSlider"
  if (slot === "mid-cycle") return "scenarioMidName"
  if (slot === "late-capacity") return "scenarioLateName"
  if (slot === "bullwhip") return "scenarioBullwhipName"
  return "scenarioAiName"
}

/**
 * Resolve the elasticity applied to one layer for one slot.
 * A user sandbox override always wins. Otherwise an asymmetric transmission fixture supplies
 * its own per-layer profile. Otherwise the chain default from the data file applies.
 */
export function effectiveElasticity(
  data: ChainFile,
  segment: SegmentId,
  slot: CompareSlot,
  overrides: ElasticityProfile,
): number {
  const own = overrides[segment]
  if (own !== undefined) return own
  if (slot !== "slider") {
    const profile = applicationScenario(slot).profiles
    const fixture = profile?.[segment]
    if (fixture !== undefined) return fixture
  }
  return data.scenario.segments[segment].elasticity
}

function pointCount(data: ChainFile, metricId: string): number {
  return data.companies.reduce((total, company) => total + (metricOf(company, metricId)?.points.length ?? 0), 0)
}

function scenarioPoolUsd(
  data: ChainFile,
  basis: "grossProfit" | "operatingProfit",
  shockPct: number,
  slot: CompareSlot,
  overrides: ElasticityProfile,
): number | null {
  const rows = data.companies.map(poolRow).filter((row) => row.metricId === basis && row.usd)
  if (rows.length === 0) return null
  return rows.reduce((total, row) => {
    const elasticity = effectiveElasticity(data, row.company.segment, slot, overrides)
    return total + shockedUsd(row.usd?.usdMillion ?? 0, elasticity, shockPct)
  }, 0)
}

function capexObserved(data: ChainFile): { usdMillion: number | null; companyCount: number } {
  const amounts: number[] = []
  for (const company of data.companies) {
    const metric = metricOf(company, "capex")
    const point = latestPoint(company, "capex")
    if (!metric || !point) continue
    const usd = toUsd(point, metric.unit)
    if (!usd) continue
    amounts.push(usd.usdMillion)
  }
  if (amounts.length === 0) return { usdMillion: null, companyCount: 0 }
  return { usdMillion: amounts.reduce((total, value) => total + value, 0), companyCount: amounts.length }
}

function anchorsOf(data: ChainFile): ObservedAnchor[] {
  return OBSERVED_ANCHORS.map((anchor) => {
    const company = data.companies.find((item) => item.id === anchor.companyId)
    const change = company ? yoyRatio(company, anchor.metricId) : null
    return {
      companyId: anchor.companyId,
      metricId: anchor.metricId,
      ratio: change?.ratio ?? null,
      fromLabel: change?.from.fiscalLabel ?? null,
      toLabel: change?.to.fiscalLabel ?? null,
    }
  })
}

const ALL_SEGMENTS: SegmentId[] = ["equipment", "materials", "devices", "design", "systems"]

export function buildHeadline(
  data: ChainFile,
  shockPct: number,
  slot: CompareSlot,
  overrides: ElasticityProfile = {},
): ScenarioHeadline {
  const rows = data.companies.map(poolRow)
  const capex = capexObserved(data)
  const elasticities = {} as Record<SegmentId, number>
  const indexes = {} as Record<SegmentId, number>
  for (const segment of ALL_SEGMENTS) {
    const elasticity = effectiveElasticity(data, segment, slot, overrides)
    elasticities[segment] = elasticity
    indexes[segment] = profitIndex(elasticity, shockPct)
  }
  return {
    slot,
    shockPct,
    indexes,
    elasticities,
    grossObservedUsdMillion: sumPool(rows, "grossProfit").usdMillion,
    grossScenarioUsdMillion: scenarioPoolUsd(data, "grossProfit", shockPct, slot, overrides),
    operatingObservedUsdMillion: sumPool(rows, "operatingProfit").usdMillion,
    operatingScenarioUsdMillion: scenarioPoolUsd(data, "operatingProfit", shockPct, slot, overrides),
    capexObservedUsdMillion: capex.usdMillion,
    capexCompanyCount: capex.companyCount,
    capacityPointCount: pointCount(data, "capacity"),
    ordersPointCount: pointCount(data, "orders"),
    anchors: anchorsOf(data),
  }
}

export function headlineFor(
  data: ChainFile,
  slot: CompareSlot,
  sliderShock: number,
  overrides: ElasticityProfile = {},
): ScenarioHeadline {
  return buildHeadline(data, shockForSlot(slot, sliderShock), slot, overrides)
}

/**
 * Profit-to-capex coverage under a scenario: shocked pool profit divided by the observed
 * capital-spending base. Below 1 means the shocked profit pool no longer funds the build-out.
 */
export function coverageUnderScenario(
  data: ChainFile,
  shockPct: number,
  slot: CompareSlot,
  overrides: ElasticityProfile = {},
): { grossCoverage: number | null; capexUsdMillion: number | null } {
  const gross = scenarioPoolUsd(data, "grossProfit", shockPct, slot, overrides)
  const capex = capexObserved(data)
  if (gross === null || capex.usdMillion === null || capex.usdMillion === 0) {
    return { grossCoverage: null, capexUsdMillion: capex.usdMillion }
  }
  return { grossCoverage: gross / capex.usdMillion, capexUsdMillion: capex.usdMillion }
}
