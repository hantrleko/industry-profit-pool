import { poolRow } from "./analytics.ts"
import {
  buildHeadline,
  headlineFor,
  TEACHING_MARK,
  type ApplicationScenarioId,
  type CompareSlot,
  type ScenarioHeadline,
} from "./application.ts"
import { fill, messages } from "../i18n/messages.ts"
import { formatIndex, formatPct } from "./format.ts"
import type { Locale } from "./locale.ts"
import { shockedUsd } from "./scenario.ts"
import { DATA_FILE, FAMILY_NAME, PAGES_HOME } from "./site.ts"
import type { ChainFile } from "./types.ts"

export interface CompanyExportRow {
  id: string
  ticker: string
  name: string
  nameZh: string
  segment: string
  poolBasis: string
  fiscalLabel: string
  observedUsdMillion: number | null
  scenarioUsdMillion: number | null
  pointKind: string
}

export interface DeskExportDocument {
  desk: "industry-profit-pool"
  version: string
  /** Offline fixture. The desk does not read a live feed. */
  live: false
  family: typeof FAMILY_NAME
  kind: "teaching-application-fixture"
  teaching: typeof TEACHING_MARK
  compiledAt: string
  exportedAt: string
  locale: Locale
  source: string
  fixture: string
  /** Present when the browser can name the current desk address. */
  share?: string
  demandShockPct: number
  loadedScenarioId: ApplicationScenarioId | null
  headline: ScenarioHeadline
  compare: { left: ScenarioHeadline; right: ScenarioHeadline }
  companies: CompanyExportRow[]
  memo: string
}

export interface DeskExportInput {
  data: ChainFile
  version: string
  locale: Locale
  shockPct: number
  loadedScenarioId: ApplicationScenarioId | null
  compareLeft: CompareSlot
  compareRight: CompareSlot
  memo: string
  exportedAt: string
  shareUrl?: string
}

export function companyRows(data: ChainFile, shockPct: number): CompanyExportRow[] {
  return data.companies.map((company) => {
    const row = poolRow(company)
    const elasticity = data.scenario.segments[company.segment].elasticity
    return {
      id: company.id,
      ticker: company.ticker,
      name: company.name,
      nameZh: company.nameZh,
      segment: company.segment,
      poolBasis: row.metricId,
      fiscalLabel: row.point.fiscalLabel,
      observedUsdMillion: row.usd?.usdMillion ?? null,
      scenarioUsdMillion: row.usd ? shockedUsd(row.usd.usdMillion, elasticity, shockPct) : null,
      pointKind: row.point.kind,
    }
  })
}

export function buildDeskExport(input: DeskExportInput): DeskExportDocument {
  return {
    desk: "industry-profit-pool",
    version: input.version,
    live: false,
    family: FAMILY_NAME,
    kind: "teaching-application-fixture",
    teaching: TEACHING_MARK,
    compiledAt: input.data.meta.compiledAt,
    exportedAt: input.exportedAt,
    locale: input.locale,
    source: PAGES_HOME,
    fixture: DATA_FILE,
    ...(input.shareUrl ? { share: input.shareUrl } : {}),
    demandShockPct: input.shockPct,
    loadedScenarioId: input.loadedScenarioId,
    headline: buildHeadline(input.data, input.shockPct, "slider"),
    compare: {
      left: headlineFor(input.data, input.compareLeft, input.shockPct),
      right: headlineFor(input.data, input.compareRight, input.shockPct),
    },
    companies: companyRows(input.data, input.shockPct),
    memo: input.memo,
  }
}

export function suggestedMemo(
  locale: Locale,
  input: {
    compiledAt: string
    shockPct: number
    loadedName: string
    leftName: string
    rightName: string
    headline: ScenarioHeadline
  },
): string {
  const t = messages[locale]
  return fill(t.memoTemplate, {
    badge: t.packBadge,
    date: input.compiledAt,
    shock: formatPct(input.shockPct / 100, locale),
    loaded: input.loadedName,
    materials: formatIndex(input.headline.indexes.materials, locale),
    devices: formatIndex(input.headline.indexes.devices, locale),
    systems: formatIndex(input.headline.indexes.systems, locale),
    capacity: String(input.headline.capacityPointCount),
    orders: String(input.headline.ordersPointCount),
    left: input.leftName,
    right: input.rightName,
  })
}

export function exportFilename(kind: "json" | "csv" | "memo", version: string, compiledAt: string): string {
  const ext = kind === "memo" ? "memo.txt" : kind
  return `industry-profit-pool-${version}-${compiledAt}.${ext}`
}

const CSV_COLUMNS = [
  "record",
  "id",
  "segment",
  "metric",
  "fiscalLabel",
  "observed",
  "scenario",
  "index",
  "shockPct",
  "note",
] as const

function csvNumber(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return ""
  const rounded = Math.round(value * 1e6) / 1e6
  return String(rounded)
}

function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`
  return value
}

interface CsvDraft {
  record: string
  id: string
  segment: string
  metric: string
  fiscalLabel: string
  observed: string
  scenario: string
  index: string
  shockPct: string
  note: string
}

function draft(partial: Partial<CsvDraft> & Pick<CsvDraft, "record" | "id" | "metric">): CsvDraft {
  return {
    record: partial.record,
    id: partial.id,
    segment: partial.segment ?? "",
    metric: partial.metric,
    fiscalLabel: partial.fiscalLabel ?? "",
    observed: partial.observed ?? "",
    scenario: partial.scenario ?? "",
    index: partial.index ?? "",
    shockPct: partial.shockPct ?? "",
    note: partial.note ?? "",
  }
}

export function deskCsvRows(doc: DeskExportDocument): CsvDraft[] {
  const shock = csvNumber(doc.demandShockPct)
  const headline = doc.headline
  const rows: CsvDraft[] = [
    draft({ record: "meta", id: doc.desk, metric: "kind", fiscalLabel: doc.kind, note: "teaching-application-fixture" }),
    draft({ record: "meta", id: "compiledAt", metric: "compiledAt", fiscalLabel: doc.compiledAt, note: "offline-fixture" }),
    draft({ record: "meta", id: "live", metric: "live", fiscalLabel: "false", note: "live:false" }),
    ...(doc.share ? [draft({ record: "meta", id: "share", metric: "url", note: doc.share })] : []),
    draft({
      record: "headline",
      id: "materials",
      segment: "materials",
      metric: "profitIndex",
      index: csvNumber(headline.indexes.materials),
      shockPct: shock,
      note: "teaching-scenario",
    }),
    draft({
      record: "headline",
      id: "devices",
      segment: "devices",
      metric: "profitIndex",
      index: csvNumber(headline.indexes.devices),
      shockPct: shock,
      note: "teaching-scenario",
    }),
    draft({
      record: "headline",
      id: "systems",
      segment: "systems",
      metric: "profitIndex",
      index: csvNumber(headline.indexes.systems),
      shockPct: shock,
      note: "teaching-scenario",
    }),
    draft({
      record: "headline",
      id: "grossProfit",
      metric: "poolSum",
      observed: csvNumber(headline.grossObservedUsdMillion),
      scenario: csvNumber(headline.grossScenarioUsdMillion),
      shockPct: shock,
      note: "sample-sum",
    }),
    draft({
      record: "headline",
      id: "operatingProfit",
      metric: "poolSum",
      observed: csvNumber(headline.operatingObservedUsdMillion),
      scenario: csvNumber(headline.operatingScenarioUsdMillion),
      shockPct: shock,
      note: "sample-sum",
    }),
    draft({
      record: "headline",
      id: "capex",
      metric: "observedSum",
      observed: csvNumber(headline.capexObservedUsdMillion),
      shockPct: shock,
      note: "observed",
    }),
    draft({
      record: "blank",
      id: "capacity",
      metric: "pointCount",
      observed: csvNumber(headline.capacityPointCount),
      note: "fixture-blank",
    }),
    draft({
      record: "blank",
      id: "orders",
      metric: "pointCount",
      observed: csvNumber(headline.ordersPointCount),
      note: "fixture-blank",
    }),
  ]
  for (const anchor of headline.anchors) {
    rows.push(
      draft({
        record: "anchor",
        id: anchor.companyId,
        metric: anchor.metricId,
        fiscalLabel: anchor.fromLabel && anchor.toLabel ? `${anchor.fromLabel} -> ${anchor.toLabel}` : "",
        observed: csvNumber(anchor.ratio),
        note: "observed-yoy",
      }),
    )
  }
  for (const side of [doc.compare.left, doc.compare.right]) {
    rows.push(
      draft({
        record: "compare",
        id: side.slot,
        segment: "devices",
        metric: "profitIndex",
        index: csvNumber(side.indexes.devices),
        shockPct: csvNumber(side.shockPct),
        note: "teaching-scenario",
      }),
    )
  }
  for (const company of doc.companies) {
    rows.push(
      draft({
        record: "company",
        id: company.id,
        segment: company.segment,
        metric: company.poolBasis,
        fiscalLabel: company.fiscalLabel,
        observed: csvNumber(company.observedUsdMillion),
        scenario: csvNumber(company.scenarioUsdMillion),
        shockPct: shock,
        note: doc.demandShockPct === 0 ? "matches-observed" : "scenario",
      }),
    )
  }
  return rows
}

export function deskCsv(doc: DeskExportDocument): string {
  const lines = [CSV_COLUMNS.join(",")]
  for (const row of deskCsvRows(doc)) {
    lines.push(CSV_COLUMNS.map((column) => csvCell(row[column])).join(","))
  }
  return `${lines.join("\n")}\n`
}

export function triggerDownload(filename: string, mime: string, body: string): void {
  const blob = new Blob([body], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.rel = "noopener"
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
