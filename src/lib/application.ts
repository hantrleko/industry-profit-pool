import { latestPoint, metricOf, poolRow, sumPool, toUsd, yoyRatio } from "./analytics.ts"
import { profitIndex, shockedUsd } from "./scenario.ts"
import type { ChainFile, SegmentId } from "./types.ts"

/** Named teaching fixtures. They only preset the demand shock already on the slider. */
export const APPLICATION_SCENARIOS = [
  { id: "mid-cycle", shockPct: 10 },
  { id: "late-capacity", shockPct: -10 },
] as const

export type ApplicationScenarioId = (typeof APPLICATION_SCENARIOS)[number]["id"]

export const COMPARE_SLOTS = ["slider", "mid-cycle", "late-capacity"] as const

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
}

export function applicationScenario(id: ApplicationScenarioId): (typeof APPLICATION_SCENARIOS)[number] {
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

export function slotMessageKey(slot: CompareSlot): "compareSlider" | "scenarioMidName" | "scenarioLateName" {
  if (slot === "slider") return "compareSlider"
  if (slot === "mid-cycle") return "scenarioMidName"
  return "scenarioLateName"
}

function pointCount(data: ChainFile, metricId: string): number {
  return data.companies.reduce((total, company) => total + (metricOf(company, metricId)?.points.length ?? 0), 0)
}

function scenarioPoolUsd(
  data: ChainFile,
  basis: "grossProfit" | "operatingProfit",
  shockPct: number,
): number | null {
  const rows = data.companies.map(poolRow).filter((row) => row.metricId === basis && row.usd)
  if (rows.length === 0) return null
  return rows.reduce((total, row) => {
    const elasticity = data.scenario.segments[row.company.segment].elasticity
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

export function buildHeadline(data: ChainFile, shockPct: number, slot: CompareSlot): ScenarioHeadline {
  const rows = data.companies.map(poolRow)
  const capex = capexObserved(data)
  return {
    slot,
    shockPct,
    indexes: {
      materials: profitIndex(data.scenario.segments.materials.elasticity, shockPct),
      devices: profitIndex(data.scenario.segments.devices.elasticity, shockPct),
      systems: profitIndex(data.scenario.segments.systems.elasticity, shockPct),
    },
    grossObservedUsdMillion: sumPool(rows, "grossProfit").usdMillion,
    grossScenarioUsdMillion: scenarioPoolUsd(data, "grossProfit", shockPct),
    operatingObservedUsdMillion: sumPool(rows, "operatingProfit").usdMillion,
    operatingScenarioUsdMillion: scenarioPoolUsd(data, "operatingProfit", shockPct),
    capexObservedUsdMillion: capex.usdMillion,
    capexCompanyCount: capex.companyCount,
    capacityPointCount: pointCount(data, "capacity"),
    ordersPointCount: pointCount(data, "orders"),
    anchors: anchorsOf(data),
  }
}

export function headlineFor(data: ChainFile, slot: CompareSlot, sliderShock: number): ScenarioHeadline {
  return buildHeadline(data, shockForSlot(slot, sliderShock), slot)
}
