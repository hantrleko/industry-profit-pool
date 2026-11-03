import type { Company, Metric, Point, PointKind, SegmentId } from "./types.ts"

export interface UsdAmount {
  usdMillion: number
  fxKind: PointKind
  fxNote: string
}

export function metricOf(company: Company, id: string): Metric | undefined {
  return company.metrics.find((metric) => metric.id === id)
}

export function sortedPoints(metric: Metric | undefined): Point[] {
  if (!metric) return []
  return [...metric.points].sort((a, b) => a.periodEnd.localeCompare(b.periodEnd))
}

export function latestPoint(company: Company, id: string): Point | null {
  const points = sortedPoints(metricOf(company, id))
  return points.at(-1) ?? null
}

export function toUsd(point: Point, unit: string): UsdAmount | null {
  if (unit === "usd_m") {
    return { usdMillion: point.value, fxKind: "reported", fxNote: "披露货币为美元" }
  }
  if (!point.usdBridge || point.usdBridge.nativePerUsd <= 0) return null
  return {
    usdMillion: point.value / point.usdBridge.nativePerUsd,
    fxKind: point.usdBridge.kind,
    fxNote: point.usdBridge.note,
  }
}

export interface PoolRow {
  company: Company
  metricId: "grossProfit" | "operatingProfit"
  point: Point
  unit: string
  usd: UsdAmount | null
}

export function poolRow(company: Company): PoolRow {
  const metric = metricOf(company, company.poolBasis)
  const point = latestPoint(company, company.poolBasis)
  if (!metric || !point) {
    throw new Error(`${company.id} 缺少利润池观察`)
  }
  return {
    company,
    metricId: company.poolBasis,
    point,
    unit: metric.unit,
    usd: toUsd(point, metric.unit),
  }
}

export interface PoolSum {
  rows: PoolRow[]
  usdMillion: number | null
  missing: string[]
}

export function sumPool(rows: PoolRow[], basis: "grossProfit" | "operatingProfit"): PoolSum {
  const picked = rows.filter((row) => row.metricId === basis)
  const missing = picked.filter((row) => row.usd === null).map((row) => row.company.nameZh)
  const convertible = picked.filter((row) => row.usd !== null)
  return {
    rows: picked,
    usdMillion:
      convertible.length === 0
        ? null
        : convertible.reduce((total, row) => total + (row.usd?.usdMillion ?? 0), 0),
    missing,
  }
}

export function segmentRows(rows: PoolRow[], segment: SegmentId): PoolRow[] {
  return rows.filter((row) => row.company.segment === segment)
}

export interface DerivedMargin {
  point: Point
  proxy: boolean
  unit: "pct"
  definition: string
}

export function marginSeries(company: Company): DerivedMargin[] {
  const gross = sortedPoints(metricOf(company, "grossMargin"))
  if (gross.length > 0) {
    const definition = metricOf(company, "grossMargin")?.definition ?? "毛利率"
    return gross.map((point) => ({ point, proxy: point.kind !== "reported", unit: "pct", definition }))
  }
  const revenue = sortedPoints(metricOf(company, "revenue"))
  const operating = sortedPoints(metricOf(company, "operatingProfit"))
  const margins: DerivedMargin[] = []
  for (const profit of operating) {
    const sales = revenue.find((point) => point.periodEnd === profit.periodEnd)
    if (!sales || sales.value === 0) continue
    const salesUnit = metricOf(company, "revenue")?.unit
    const profitUnit = metricOf(company, "operatingProfit")?.unit
    if (salesUnit !== profitUnit) continue
    margins.push({
      point: {
        ...profit,
        value: (profit.value / sales.value) * 100,
        kind: "derived",
        source: `${profit.source}；${sales.source}`,
        note: "营业利润 ÷ 同期收入。不是毛利率。",
      },
      proxy: true,
      unit: "pct",
      definition: "营业利润率，用作没有毛利率时的代理",
    })
  }
  return margins
}

export interface PlotPoint {
  x: number
  y: number
  kind: PointKind
  fiscalLabel: string
  periodEnd: string
  source: string
  note?: string
  proxyLine: boolean
}

export interface PlotSeries {
  company: Company
  points: PlotPoint[]
  unit: string
  definition: string
  proxySeries: boolean
}

function yearOf(point: Point, align: "calendar" | "fiscal"): number {
  return align === "calendar" ? point.axisYear : point.fiscalYear
}

export function plotMetric(
  companies: Company[],
  metricId: string,
  align: "calendar" | "fiscal",
): PlotSeries[] {
  return companies.map((company) => {
    if (metricId === "grossMargin") {
      const margins = marginSeries(company)
      return {
        company,
        unit: "pct",
        definition: margins[0]?.definition ?? "没有毛利率，也没有可相除的营业利润与收入",
        proxySeries: margins.some((item) => item.proxy),
        points: margins.map((item) => ({
          x: yearOf(item.point, align),
          y: item.point.value,
          kind: item.point.kind,
          fiscalLabel: item.point.fiscalLabel,
          periodEnd: item.point.periodEnd,
          source: item.point.source,
          note: item.point.note,
          proxyLine: item.proxy || item.point.kind !== "reported",
        })),
      }
    }
    const metric = metricOf(company, metricId)
    const points = sortedPoints(metric)
    return {
      company,
      unit: metric?.unit ?? "",
      definition: metric?.definition ?? "未定义",
      proxySeries: points.some((point) => point.kind !== "reported"),
      points: points.map((point) => ({
        x: yearOf(point, align),
        y: point.value,
        kind: point.kind,
        fiscalLabel: point.fiscalLabel,
        periodEnd: point.periodEnd,
        source: point.source,
        note: point.note,
        proxyLine: point.kind !== "reported",
      })),
    }
  })
}

export function indexSeries(series: PlotSeries): PlotSeries {
  return {
    ...series,
    unit: "index",
    points: (() => {
      const ordered = [...series.points].sort((a, b) => a.x - b.x || a.periodEnd.localeCompare(b.periodEnd))
      const base = ordered[0]
      if (!base || base.y <= 0) return []
      return ordered.map((point) => ({ ...point, y: (point.y / base.y) * 100 }))
    })(),
  }
}

export interface AnnualRun {
  points: PlotPoint[]
}

/** Connect a line only across adjacent integer years so a missing year stays a gap. */
export function annualRuns(points: PlotPoint[]): AnnualRun[] {
  const ordered = [...points].sort((a, b) => a.x - b.x)
  const runs: AnnualRun[] = []
  let current: PlotPoint[] = []
  for (const point of ordered) {
    const prev = current.at(-1)
    if (!prev || point.x === prev.x + 1) current.push(point)
    else {
      runs.push({ points: current })
      current = [point]
    }
  }
  if (current.length > 0) runs.push({ points: current })
  return runs
}

export function yoyRatio(company: Company, metricId: string): { from: Point; to: Point; ratio: number } | null {
  const points = sortedPoints(metricOf(company, metricId))
  if (points.length < 2) return null
  const to = points.at(-1)
  const from = points.at(-2)
  if (!from || !to || from.value === 0) return null
  return { from, to, ratio: to.value / from.value - 1 }
}

export function marginPointChange(company: Company): { from: number; to: number; pp: number; proxy: boolean } | null {
  const series = marginSeries(company)
  if (series.length < 2) return null
  const from = series.at(-2)
  const to = series.at(-1)
  if (!from || !to) return null
  return { from: from.point.value, to: to.point.value, pp: to.point.value - from.point.value, proxy: from.proxy || to.proxy }
}

export function gapText(company: Company, metricId: string): string | null {
  const metric = metricOf(company, metricId)
  if (!metric) return "资料里没有这个指标"
  if (metric.points.length > 0) return null
  return metric.gap ?? "未披露，保持空白"
}

export type ChartEdge = "empty" | "single-year" | "plot"

/** A line needs two different years. One year, or no finite points, is not a blank chart. */
export function chartEdge(series: PlotSeries[]): ChartEdge {
  const years = new Set<number>()
  let count = 0
  for (const item of series) {
    for (const point of item.points) {
      if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) continue
      count += 1
      years.add(point.x)
    }
  }
  if (count === 0) return "empty"
  if (years.size < 2) return "single-year"
  return "plot"
}

export function sameUnit(series: PlotSeries[]): string | null {
  const units = new Set(series.filter((item) => item.points.length > 0).map((item) => item.unit))
  if (units.size !== 1) return null
  return [...units][0] ?? null
}
