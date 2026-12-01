import { alignedYearPair, fiscallyAdjacent, latestPoint, metricOf, poolRow, sortedPoints, toUsd } from "./analytics.ts"
import type { Company, Metric, SegmentId } from "./types.ts"

export const SEGMENT_ORDER: SegmentId[] = ["equipment", "materials", "devices", "design", "systems"]
/** V1 manufacturing baseline: the three layers shipped before the five-layer expansion. */
export const BASELINE_SEGMENTS: SegmentId[] = ["materials", "devices", "systems"]

export type ViewMode = "five" | "baseline"

export function segmentsForView(view: ViewMode): SegmentId[] {
  return view === "five" ? SEGMENT_ORDER : BASELINE_SEGMENTS
}

export function companyInView(company: Company, view: ViewMode): boolean {
  return segmentsForView(view).includes(company.segment)
}

export interface PoolShare {
  segment: SegmentId
  usdMillion: number
  share: number
  companyCount: number
}

/**
 * Profit-pool share migration across layers for one axis year.
 * Only companies whose pool metric converts to USD enter the pool; shares sum to 1
 * across the layers present that year. Returns null when nothing converts.
 */
export function profitPoolMigration(
  companies: Company[],
  basis: "grossProfit" | "operatingProfit",
  axisYear: number,
  segments: SegmentId[] = SEGMENT_ORDER,
): PoolShare[] | null {
  const totals = new Map<SegmentId, { usd: number; count: number }>()
  for (const company of companies) {
    if (!segments.includes(company.segment)) continue
    if (company.poolBasis !== basis) continue
    const metric = metricOf(company, company.poolBasis)
    if (!metric) continue
    const point = sortedPoints(metric).find((p) => p.axisYear === axisYear)
    if (!point) continue
    const usd = toUsd(point, metric.unit)
    if (!usd) continue
    const entry = totals.get(company.segment) ?? { usd: 0, count: 0 }
    entry.usd += usd.usdMillion
    entry.count += 1
    totals.set(company.segment, entry)
  }
  const grand = [...totals.values()].reduce((sum, entry) => sum + entry.usd, 0)
  if (grand === 0) return null
  return segments
    .filter((segment) => totals.has(segment))
    .map((segment) => {
      const entry = totals.get(segment) ?? { usd: 0, count: 0 }
      return { segment, usdMillion: entry.usd, share: entry.usd / grand, companyCount: entry.count }
    })
}

export interface ConstantMigration {
  yearA: number
  yearB: number
  /** Companies present in the pool in both years — the constant-coverage set. */
  companyCount: number
  rowsA: PoolShare[]
  rowsB: PoolShare[]
}

function poolMember(company: Company, basis: "grossProfit" | "operatingProfit", axisYear: number, segments: SegmentId[]): boolean {
  if (!segments.includes(company.segment)) return false
  if (company.poolBasis !== basis) return false
  const metric = metricOf(company, company.poolBasis)
  if (!metric) return false
  const point = sortedPoints(metric).find((p) => p.axisYear === axisYear)
  if (!point) return false
  return toUsd(point, metric.unit) !== null
}

/**
 * Constant-coverage migration between two years. Cross-year share comparisons
 * are meaningless when the pool membership changes — a layer missing in one
 * year inflates every other layer's share. Here both years are computed over
 * the same companies: those with a USD-convertible pool value in BOTH years.
 * Layers or companies absent from that intersection simply do not enter the
 * comparison, and companyCount says how thin the coverage is.
 */
export function profitPoolMigrationConstant(
  companies: Company[],
  basis: "grossProfit" | "operatingProfit",
  yearA: number,
  yearB: number,
  segments: SegmentId[] = SEGMENT_ORDER,
): ConstantMigration | null {
  const constant = companies.filter(
    (company) => poolMember(company, basis, yearA, segments) && poolMember(company, basis, yearB, segments),
  )
  if (constant.length === 0) return null
  const rowsA = profitPoolMigration(constant, basis, yearA, segments)
  const rowsB = profitPoolMigration(constant, basis, yearB, segments)
  if (!rowsA || !rowsB) return null
  return { yearA, yearB, companyCount: constant.length, rowsA, rowsB }
}

export interface RatioPoint {
  axisYear: number
  fiscalLabel: string
  value: number
}

function ratioSeries(company: Company, numeratorId: string, denominatorId: string, scale: number): RatioPoint[] {
  const numMetric = metricOf(company, numeratorId)
  const denMetric = metricOf(company, denominatorId)
  if (!numMetric || !denMetric) return []
  if (numMetric.unit !== denMetric.unit) return []
  const den = sortedPoints(denMetric)
  const out: RatioPoint[] = []
  for (const numerator of sortedPoints(numMetric)) {
    const denominator = den.find((point) => point.periodEnd === numerator.periodEnd)
    if (!denominator || denominator.value === 0) continue
    out.push({
      axisYear: numerator.axisYear,
      fiscalLabel: numerator.fiscalLabel,
      value: (numerator.value / denominator.value) * scale,
    })
  }
  return out
}

/** Capex intensity, capex / revenue, as a percentage. Same-currency pairs only. */
export function capexIntensitySeries(company: Company): RatioPoint[] {
  return ratioSeries(company, "capex", "revenue", 100)
}

/** Profit-to-capex coverage, pool profit / capex. Above 1 means profit funds the build-out. */
export function profitCoverageSeries(company: Company): RatioPoint[] {
  return ratioSeries(company, company.poolBasis, "capex", 1)
}

export interface SpreadPoint {
  axisYear: number
  fiscalLabel: string
  inventoryYoY: number
  revenueYoY: number
  /** inventoryYoY - revenueYoY, in percentage points. Positive means stock builds faster than sales. */
  spreadPp: number
}

/** Inventory-versus-revenue growth scissors, computed in the company's own reporting currency. */
export function inventoryRevenueSpread(company: Company): SpreadPoint[] {
  const inventory = sortedPoints(metricOf(company, "inventory"))
  const revenue = sortedPoints(metricOf(company, "revenue"))
  const out: SpreadPoint[] = []
  for (let index = 1; index < inventory.length; index += 1) {
    const currentInv = inventory[index]
    const priorInv = inventory[index - 1]
    if (!currentInv || !priorInv || priorInv.value <= 0) continue
    // Both legs must span the same single fiscal year. A skipped year in either
    // series turns the change into a multi-year cumulative move, not a YoY spread.
    if (!fiscallyAdjacent(priorInv, currentInv)) continue
    const revNow = revenue.find((point) => point.periodEnd === currentInv.periodEnd)
    const revPrior = revenue.find((point) => point.periodEnd === priorInv.periodEnd)
    if (!revNow || !revPrior || revPrior.value <= 0) continue
    if (!fiscallyAdjacent(revPrior, revNow)) continue
    const inventoryYoY = (currentInv.value / priorInv.value - 1) * 100
    const revenueYoY = (revNow.value / revPrior.value - 1) * 100
    out.push({
      axisYear: currentInv.axisYear,
      fiscalLabel: currentInv.fiscalLabel,
      inventoryYoY,
      revenueYoY,
      spreadPp: inventoryYoY - revenueYoY,
    })
  }
  return out
}

export type CyclePhase = "expansion" | "recovery" | "overhang" | "clearing"

export interface PhaseReading {
  company: Company
  phase: CyclePhase
  axisYear: number
  profitYoY: number
  capexYoY: number
}

/**
 * Cycle-phase quadrant from the two most recent axis years.
 * x: pool-profit YoY sign. y: capex YoY sign.
 * Only mechanical: a small-capex fabless designer still gets classified, so the UI
 * must note that the capex axis is meaningful mainly for manufacturing layers.
 */
export function cyclePhase(company: Company): PhaseReading | null {
  // Both axes must span the same single fiscal year: the latest period where pool profit
  // and capex share start and end dates, adjacent in both series. A missing year (Micron's
  // 2023→2025 capex) or a nonpositive base (negative profit) yields no reading rather than
  // a percentage whose sign cannot be read as expansion or contraction.
  const pair = alignedYearPair(company, company.poolBasis, "capex")
  if (pair.status !== "ok") return null
  const profitFrom = pair.from
  const profitTo = pair.to
  const capexSeries = sortedPoints(metricOf(company, "capex"))
  const capexFrom = capexSeries.find((point) => point.periodEnd === pair.from.periodEnd)
  const capexTo = capexSeries.find((point) => point.periodEnd === pair.to.periodEnd)
  if (!capexFrom || !capexTo) return null
  if (profitFrom.value <= 0 || capexFrom.value <= 0) return null
  const profitYoY = profitTo.value / profitFrom.value - 1
  const capexYoY = capexTo.value / capexFrom.value - 1
  const profitUp = profitYoY > 0
  const capexUp = capexYoY > 0
  const phase: CyclePhase = profitUp && capexUp ? "expansion" : profitUp ? "recovery" : capexUp ? "overhang" : "clearing"
  return { company, phase, axisYear: profitTo.axisYear, profitYoY, capexYoY }
}

export interface CapexWfeBridge {
  axisYear: number
  /** Manufacturing (devices) capex, USD millions. */
  devicesCapexUsdMillion: number
  /** WFE (equipment) revenue, USD millions. */
  equipmentRevenueUsdMillion: number
  /** devicesCapex / equipmentRevenue. Above 1 means fab capex exceeds what this WFE sample books. */
  ratio: number
  devicesCompanyCount: number
  equipmentCompanyCount: number
}

function sumUsd(companies: Company[], segment: SegmentId, metricId: string, axisYear: number): { usd: number; count: number } {
  let usd = 0
  let count = 0
  for (const company of companies) {
    if (company.segment !== segment) continue
    const metric = metricOf(company, metricId)
    if (!metric) continue
    const point = sortedPoints(metric).find((p) => p.axisYear === axisYear)
    if (!point) continue
    const converted = toUsd(point, metric.unit)
    if (!converted) continue
    usd += converted.usdMillion
    count += 1
  }
  return { usd, count }
}

/**
 * Capex-to-WFE bridge: manufacturing capital spending is the demand, WFE revenue is the supply side
 * of the same dollar. Compare them per axis year to read how much of fab capex this equipment sample captures.
 */
export function capexWfeBridge(companies: Company[], axisYear: number): CapexWfeBridge | null {
  const capex = sumUsd(companies, "devices", "capex", axisYear)
  const wfe = sumUsd(companies, "equipment", "revenue", axisYear)
  if (capex.count === 0 || wfe.count === 0 || wfe.usd === 0) return null
  return {
    axisYear,
    devicesCapexUsdMillion: capex.usd,
    equipmentRevenueUsdMillion: wfe.usd,
    ratio: capex.usd / wfe.usd,
    devicesCompanyCount: capex.count,
    equipmentCompanyCount: wfe.count,
  }
}

/** Distinct axis years that have at least one pool observation across the chain. */
export function poolYears(companies: Company[]): number[] {
  const years = new Set<number>()
  for (const company of companies) {
    for (const point of sortedPoints(metricOf(company, company.poolBasis))) {
      years.add(point.axisYear)
    }
  }
  return [...years].sort((a, b) => a - b)
}

/** Latest available capex for a company in USD millions, for coverage stress math. */
export function latestCapexUsd(company: Company): number | null {
  const metric: Metric | undefined = metricOf(company, "capex")
  const point = latestPoint(company, "capex")
  if (!metric || !point) return null
  const usd = toUsd(point, metric.unit)
  return usd ? usd.usdMillion : null
}

/** Latest pool profit for a company in USD millions. */
export function latestPoolUsd(company: Company): number | null {
  const row = poolRow(company)
  return row.usd ? row.usd.usdMillion : null
}
