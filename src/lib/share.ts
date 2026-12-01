import { applicationScenario, type ApplicationScenarioId, type CompareSlot } from "./application.ts"
import type { ViewMode } from "./cycle-analytics.ts"
import { readStoredLocale, type Locale } from "./locale.ts"
import { clampShock } from "./scenario.ts"
import type { ScenarioSpec, SegmentId } from "./types.ts"

export const TIMELINE_METRICS = ["revenue", "grossMargin", "inventory", "capex", "capacity", "orders"] as const
export type TimelineMetric = (typeof TIMELINE_METRICS)[number]

export const TIMELINE_LAYERS = ["equipment", "materials", "devices", "design", "systems", "all"] as const
export type TimelineLayer = (typeof TIMELINE_LAYERS)[number]

export type ElasticityMap = Partial<Record<SegmentId, number>>

/**
 * Desk state that a link can restore.
 * Welcome is deliberately absent: the guide stays first-visit / version-bump only.
 *
 * Hash keys, omitted when they match the default:
 * l locale zh|en (always written), seg chain layer, log profit-chart log,
 * m timeline metric (margin = gross margin), ly timeline layer, al cal|fis,
 * sc idx|lvl, px wafer-output proxy, co company ids or "-", sk demand shock,
 * pk scenario pack, cl/cr compare columns, f open fold ids.
 */
export interface DeskShare {
  locale: Locale
  segment: SegmentId
  log: boolean
  metric: TimelineMetric
  layer: TimelineLayer
  align: "calendar" | "fiscal"
  scale: "index" | "level"
  proxy: boolean
  /** null = every company in the active layer. [] = none checked. */
  companies: string[] | null
  shock: number
  pack: ApplicationScenarioId | null
  compareLeft: CompareSlot
  compareRight: CompareSlot
  view: ViewMode
  duelLeft: string | null
  duelRight: string | null
  elasticity: ElasticityMap
  folds: readonly string[]
}

const SEGMENTS = ["equipment", "materials", "devices", "design", "systems"] as const
const PACKS = ["mid-cycle", "late-capacity", "bullwhip", "ai-divergence"] as const
const SLOTS = ["slider", "mid-cycle", "late-capacity", "bullwhip", "ai-divergence"] as const
const ID_TEXT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const DEFAULT_SHARE: DeskShare = {
  locale: "zh",
  segment: "devices",
  log: false,
  metric: "grossMargin",
  layer: "devices",
  align: "calendar",
  scale: "index",
  proxy: false,
  companies: null,
  shock: 0,
  pack: null,
  compareLeft: "mid-cycle",
  compareRight: "late-capacity",
  view: "five",
  duelLeft: null,
  duelRight: null,
  elasticity: {},
  folds: [],
}

export interface ParsedShare {
  share: DeskShare
  localeInUrl: boolean
}

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | null {
  if (!value) return null
  return (allowed as readonly string[]).includes(value) ? (value as T) : null
}

function readShock(raw: string | null): number {
  if (raw === null || raw.trim() === "") return 0
  const value = Number(raw)
  return Number.isFinite(value) ? value : 0
}

function readCompanies(raw: string | null): string[] | null {
  if (raw === null || raw.trim() === "") return null
  if (raw === "-" || raw === "none") return []
  const ids = raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => ID_TEXT.test(item) && item.length <= 48)
  return [...new Set(ids)].slice(0, 24).sort()
}

function readFolds(raw: string | null): string[] {
  if (!raw) return []
  const ids = raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => ID_TEXT.test(item) && item.length <= 48)
  return [...new Set(ids)].slice(0, 48).sort()
}

function readMetric(raw: string | null): TimelineMetric {
  if (raw === "margin" || raw === "grossMargin") return "grossMargin"
  return pick(raw, TIMELINE_METRICS) ?? "grossMargin"
}

function readView(raw: string | null): ViewMode {
  return raw === "3" || raw === "baseline" ? "baseline" : "five"
}

function readDuel(raw: string | null): string | null {
  if (!raw) return null
  const id = raw.trim()
  return ID_TEXT.test(id) && id.length <= 48 ? id : null
}

function readElasticity(raw: string | null): ElasticityMap {
  if (!raw) return {}
  const out: ElasticityMap = {}
  for (const pair of raw.split(",")) {
    const [key, value] = pair.split(":")
    if (!key || value === undefined) continue
    if (!(SEGMENTS as readonly string[]).includes(key)) continue
    const num = Number(value)
    if (!Number.isFinite(num)) continue
    out[key as SegmentId] = Math.min(4, Math.max(0, Math.round(num * 10) / 10))
  }
  return out
}

function elasticityToken(elasticity: ElasticityMap): string {
  return (Object.keys(elasticity) as SegmentId[])
    .filter((key) => elasticity[key] !== undefined)
    .sort()
    .map((key) => `${key}:${elasticity[key]}`)
    .join(",")
}

export function parseShare(hash: string): ParsedShare {
  const body = hash.startsWith("#") ? hash.slice(1) : hash
  let params: URLSearchParams
  try {
    params = new URLSearchParams(body)
  } catch {
    return { share: { ...DEFAULT_SHARE, folds: [] }, localeInUrl: false }
  }
  const localeRaw = params.get("l")
  const localeInUrl = localeRaw === "zh" || localeRaw === "en"
  const alignRaw = params.get("al")
  const scaleRaw = params.get("sc")
  return {
    localeInUrl,
    share: {
      locale: localeInUrl ? localeRaw : "zh",
      segment: pick(params.get("seg"), SEGMENTS) ?? "devices",
      log: params.get("log") === "1",
      metric: readMetric(params.get("m")),
      layer: pick(params.get("ly"), TIMELINE_LAYERS) ?? "devices",
      align: alignRaw === "fis" || alignRaw === "fiscal" ? "fiscal" : "calendar",
      scale: scaleRaw === "lvl" || scaleRaw === "level" ? "level" : "index",
      proxy: params.get("px") === "1",
      companies: readCompanies(params.get("co")),
      shock: readShock(params.get("sk")),
      pack: pick(params.get("pk"), PACKS),
      compareLeft: pick(params.get("cl"), SLOTS) ?? "mid-cycle",
      compareRight: pick(params.get("cr"), SLOTS) ?? "late-capacity",
      view: readView(params.get("vw")),
      duelLeft: readDuel(params.get("dl")),
      duelRight: readDuel(params.get("dr")),
      elasticity: readElasticity(params.get("eo")),
      folds: readFolds(params.get("f")),
    },
  }
}

function metricToken(metric: TimelineMetric): string {
  return metric === "grossMargin" ? "margin" : metric
}

/** Fragment query without encoding commas, so the hash stays readable and stable. */
function hashQuery(entries: Array<[string, string]>): string {
  return entries
    .map(([key, value]) => `${key}=${value}`)
    .join("&")
}

export function serializeShare(share: DeskShare): string {
  const entries: Array<[string, string]> = [["l", share.locale === "en" ? "en" : "zh"]]
  if (share.segment !== "devices") entries.push(["seg", share.segment])
  if (share.log) entries.push(["log", "1"])
  if (share.metric !== "grossMargin") entries.push(["m", metricToken(share.metric)])
  if (share.layer !== "devices") entries.push(["ly", share.layer])
  if (share.align === "fiscal") entries.push(["al", "fis"])
  if (share.scale === "level") entries.push(["sc", "lvl"])
  if (share.proxy) entries.push(["px", "1"])
  if (share.companies) entries.push(["co", share.companies.length === 0 ? "-" : [...share.companies].sort().join(",")])
  if (share.shock !== 0 && Number.isFinite(share.shock)) entries.push(["sk", String(share.shock)])
  if (share.pack) entries.push(["pk", share.pack])
  if (share.compareLeft !== "mid-cycle") entries.push(["cl", share.compareLeft])
  if (share.compareRight !== "late-capacity") entries.push(["cr", share.compareRight])
  if (share.view === "baseline") entries.push(["vw", "3"])
  if (share.duelLeft) entries.push(["dl", share.duelLeft])
  if (share.duelRight) entries.push(["dr", share.duelRight])
  const elasticityRaw = elasticityToken(share.elasticity)
  if (elasticityRaw) entries.push(["eo", elasticityRaw])
  if (share.folds.length > 0) entries.push(["f", [...share.folds].sort().join(",")])
  return hashQuery(entries)
}

export function sameShare(left: DeskShare, right: DeskShare): boolean {
  return serializeShare(left) === serializeShare(right)
}

function normalize(share: DeskShare): DeskShare {
  const elasticity: ElasticityMap = {}
  for (const key of Object.keys(share.elasticity) as SegmentId[]) {
    const value = share.elasticity[key]
    if (value === undefined || !Number.isFinite(value)) continue
    if (!(SEGMENTS as readonly string[]).includes(key)) continue
    elasticity[key] = Math.min(4, Math.max(0, Math.round(value * 10) / 10))
  }
  return {
    ...share,
    locale: share.locale === "en" ? "en" : "zh",
    companies: share.companies === null ? null : [...new Set(share.companies)].filter((id) => ID_TEXT.test(id)).sort(),
    folds: [...new Set(share.folds)].filter((id) => ID_TEXT.test(id)).sort(),
    shock: Number.isFinite(share.shock) ? share.shock : 0,
    view: share.view === "baseline" ? "baseline" : "five",
    duelLeft: share.duelLeft && ID_TEXT.test(share.duelLeft) ? share.duelLeft : null,
    duelRight: share.duelRight && ID_TEXT.test(share.duelRight) ? share.duelRight : null,
    elasticity,
  }
}

function loadInitial(): DeskShare {
  if (typeof location === "undefined") return { ...DEFAULT_SHARE, folds: [] }
  const parsed = parseShare(location.hash)
  if (!parsed.localeInUrl) parsed.share.locale = readStoredLocale()
  return normalize(parsed.share)
}

let current: DeskShare = loadInitial()
const listeners = new Set<() => void>()

export function getShare(): DeskShare {
  return current
}

export function subscribeShare(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function patchShare(patch: Partial<DeskShare>): void {
  const next = normalize({ ...current, ...patch })
  if (sameShare(next, current)) return
  current = next
  for (const listener of listeners) listener()
}

export function setFold(id: string, open: boolean): void {
  if (!ID_TEXT.test(id) || id.length > 48) return
  const has = current.folds.includes(id)
  if (open === has) return
  const folds = open ? [...current.folds, id] : current.folds.filter((item) => item !== id)
  patchShare({ folds })
}

export function applySharedShock(spec: ScenarioSpec, next: number): void {
  const shock = clampShock(spec, next)
  const pack = current.pack
  const still = pack && applicationScenario(pack).shockPct === shock ? pack : null
  patchShare({ shock, pack: still })
}

export function loadSharedPack(spec: ScenarioSpec, id: ApplicationScenarioId): void {
  patchShare({ pack: id, shock: clampShock(spec, applicationScenario(id).shockPct) })
}

function onPopState(): void {
  const parsed = parseShare(location.hash)
  const next = parsed.share
  if (!parsed.localeInUrl) next.locale = current.locale
  const normalized = normalize(next)
  if (sameShare(normalized, current)) return
  current = normalized
  for (const listener of listeners) listener()
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", onPopState)
}

/** Replace the hash after fixtures are in. A pack wins over a conflicting shock. */
export function settleShare(spec: ScenarioSpec): void {
  const share = current
  if (share.pack) {
    const wanted = clampShock(spec, applicationScenario(share.pack).shockPct)
    if (share.shock !== wanted) patchShare({ shock: wanted })
    return
  }
  const clamped = clampShock(spec, share.shock)
  if (clamped !== share.shock) patchShare({ shock: clamped })
}
