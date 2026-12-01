import type {
  Anchor,
  ChainFile,
  Company,
  Gap,
  JudgmentSpec,
  Metric,
  Point,
  PointKind,
  ScenarioSpec,
  Segment,
  SegmentId,
  UsdBridge,
} from "./types.ts"

const SEGMENTS: SegmentId[] = ["equipment", "materials", "devices", "design", "systems"]
const KINDS: PointKind[] = ["reported", "derived", "proxy"]
const JUDGMENT_IDS = ["inventory-sequence", "capex-inflection", "margin-path"] as const

function fail(path: string, message: string): never {
  throw new Error(`${path}：${message}`)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function str(value: unknown, path: string): string {
  if (typeof value !== "string" || value.trim() === "") fail(path, "需要非空字符串")
  return value
}

function optStr(value: unknown, path: string): string | null {
  if (value === null || value === undefined) return null
  return str(value, path)
}

function num(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) fail(path, "需要有限数字")
  return value
}

function arr(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) fail(path, "需要数组")
  return value
}

function kindOf(value: unknown, path: string): PointKind {
  if (typeof value !== "string" || !KINDS.includes(value as PointKind)) {
    fail(path, "口径只能是 reported、derived 或 proxy")
  }
  return value as PointKind
}

/** Currency units acceptable for money metrics; anything else must be physical or pct. */
const CURRENCY_UNITS = new Set(["usd_m", "eur_m", "jpy_m", "krw_m", "twd_m"])
const MONEY_METRICS = new Set(["revenue", "grossProfit", "operatingProfit", "capex", "inventory"])

function isRealCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12 || day < 1) return false
  const daysInMonth = [31, (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day <= daysInMonth[month - 1]
}

function intOf(value: unknown, path: string): number {
  const parsed = num(value, path)
  if (!Number.isInteger(parsed)) fail(path, "需要整数年份")
  return parsed
}

function parseBridge(value: unknown, path: string): UsdBridge | undefined {
  if (value === undefined) return undefined
  if (!isRecord(value)) fail(path, "汇率桥需要对象")
  const nativePerUsd = num(value.nativePerUsd, `${path}.nativePerUsd`)
  if (nativePerUsd <= 0) fail(path, "汇率必须为正")
  return {
    nativePerUsd,
    kind: kindOf(value.kind, `${path}.kind`),
    note: str(value.note, `${path}.note`),
  }
}

function parsePoint(value: unknown, path: string): Point {
  if (!isRecord(value)) fail(path, "需要对象")
  const periodEnd = str(value.periodEnd, `${path}.periodEnd`)
  if (!isRealCalendarDate(periodEnd)) fail(path, "期末需要真实存在的 YYYY-MM-DD 日历日")
  const axisYear = intOf(value.axisYear, `${path}.axisYear`)
  const fiscalYear = intOf(value.fiscalYear, `${path}.fiscalYear`)
  // Axis discipline: the display year is the period-end calendar year, or one less for
  // fiscal years ending early in the next calendar year (e.g. NVDA January year-end).
  // The fiscal label year stays within one of the axis year either way — staggered and
  // 52/53-week fiscal years remain valid under this rule.
  const endYear = Number(periodEnd.slice(0, 4))
  if (axisYear !== endYear && axisYear !== endYear - 1) {
    fail(path, "axisYear 与期末年份脱节")
  }
  if (fiscalYear !== axisYear && fiscalYear !== axisYear + 1) {
    fail(path, "fiscalYear 与 axisYear 脱节")
  }
  const source = str(value.source, `${path}.source`)
  if (source.length < 8) fail(path, "来源写得太短")
  return {
    axisYear,
    fiscalYear,
    periodEnd,
    fiscalLabel: str(value.fiscalLabel, `${path}.fiscalLabel`),
    value: num(value.value, `${path}.value`),
    kind: kindOf(value.kind, `${path}.kind`),
    source,
    note: value.note === undefined ? undefined : str(value.note, `${path}.note`),
    usdBridge: parseBridge(value.usdBridge, `${path}.usdBridge`),
  }
}

function parseMetric(value: unknown, path: string): Metric {
  if (!isRecord(value)) fail(path, "需要对象")
  const id = str(value.id, `${path}.id`)
  if (id === "asp" || id === "utilization") fail(path, "不接受未标注为代理的售价或稼动率字段名")
  const unit = str(value.unit, `${path}.unit`)
  if (MONEY_METRICS.has(id) && !CURRENCY_UNITS.has(unit)) {
    fail(path, `${id} 需要货币单位`)
  }
  if (id === "grossMargin" && unit !== "pct") fail(path, "毛利率单位只能是 pct")
  const points = arr(value.points, `${path}.points`).map((point, index) =>
    parsePoint(point, `${path}.points[${index}]`),
  )
  // Duplicate observations are errors. Legitimate gaps — missing years, missing FX
  // bridges — are not; nothing here requires consecutive or complete coverage.
  const axisYears = new Set<number>()
  const periodEnds = new Set<string>()
  for (const point of points) {
    if (axisYears.has(point.axisYear)) fail(path, `axisYear ${point.axisYear} 重复观察`)
    if (periodEnds.has(point.periodEnd)) fail(path, `期末 ${point.periodEnd} 重复观察`)
    axisYears.add(point.axisYear)
    periodEnds.add(point.periodEnd)
  }
  return {
    id,
    unit,
    definition: str(value.definition, `${path}.definition`),
    gap: optStr(value.gap, `${path}.gap`),
    points,
  }
}

function parseAnchor(value: unknown, path: string): Anchor {
  if (!isRecord(value)) fail(path, "需要对象")
  return {
    label: str(value.label, `${path}.label`),
    value: str(value.value, `${path}.value`),
    source: str(value.source, `${path}.source`),
    caution: str(value.caution, `${path}.caution`),
  }
}

function parseCompany(value: unknown, path: string): Company {
  if (!isRecord(value)) fail(path, "需要对象")
  const segment = str(value.segment, `${path}.segment`)
  if (!SEGMENTS.includes(segment as SegmentId)) fail(path, "未知产业链环节")
  const poolBasis = str(value.poolBasis, `${path}.poolBasis`)
  if (poolBasis !== "grossProfit" && poolBasis !== "operatingProfit") {
    fail(path, "利润池口径只能是 grossProfit 或 operatingProfit")
  }
  const metrics = arr(value.metrics, `${path}.metrics`).map((metric, index) =>
    parseMetric(metric, `${path}.metrics[${index}]`),
  )
  const metricIds = new Set(metrics.map((metric) => metric.id))
  if (metricIds.size !== metrics.length) fail(path, "指标编号在公司内重复")
  if (!metrics.some((metric) => metric.id === poolBasis && metric.points.length > 0)) {
    fail(path, "利润池口径没有观察点")
  }
  const required = ["revenue", "orders", "capacity"]
  for (const id of required) {
    if (!metrics.some((metric) => metric.id === id)) fail(path, `缺少指标 ${id}`)
  }
  return {
    id: str(value.id, `${path}.id`),
    name: str(value.name, `${path}.name`),
    nameZh: str(value.nameZh, `${path}.nameZh`),
    ticker: str(value.ticker, `${path}.ticker`),
    segment: segment as SegmentId,
    role: str(value.role, `${path}.role`),
    exposure: str(value.exposure, `${path}.exposure`),
    windowNote: optStr(value.windowNote, `${path}.windowNote`),
    poolBasis,
    risks: arr(value.risks, `${path}.risks`).map((item, index) => str(item, `${path}.risks[${index}]`)),
    anchors: arr(value.anchors ?? [], `${path}.anchors`).map((item, index) =>
      parseAnchor(item, `${path}.anchors[${index}]`),
    ),
    metrics,
  }
}

function parseSegment(value: unknown, path: string): Segment {
  if (!isRecord(value)) fail(path, "需要对象")
  const id = str(value.id, `${path}.id`)
  if (!SEGMENTS.includes(id as SegmentId)) fail(path, "未知分部")
  return {
    id: id as SegmentId,
    nameZh: str(value.nameZh, `${path}.nameZh`),
    nameEn: str(value.nameEn, `${path}.nameEn`),
    summary: str(value.summary, `${path}.summary`),
    profitChange: arr(value.profitChange, `${path}.profitChange`).map((item, index) =>
      str(item, `${path}.profitChange[${index}]`),
    ),
    capacityRhythm: arr(value.capacityRhythm, `${path}.capacityRhythm`).map((item, index) =>
      str(item, `${path}.capacityRhythm[${index}]`),
    ),
    risks: arr(value.risks, `${path}.risks`).map((item, index) => str(item, `${path}.risks[${index}]`)),
    leftOut: str(value.leftOut, `${path}.leftOut`),
  }
}

function parseJudgment(value: unknown, path: string): JudgmentSpec {
  if (!isRecord(value)) fail(path, "需要对象")
  const id = str(value.id, `${path}.id`)
  if (!JUDGMENT_IDS.includes(id as JudgmentSpec["id"])) fail(path, "判断编号不在三条之内")
  const verificationDate = str(value.verificationDate, `${path}.verificationDate`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(verificationDate)) fail(path, "验证日格式不对")
  const inputs = arr(value.inputs, `${path}.inputs`).map((item, index) => {
    if (!isRecord(item)) fail(`${path}.inputs[${index}]`, "需要对象")
    return {
      key: str(item.key, `${path}.inputs[${index}].key`),
      label: str(item.label, `${path}.inputs[${index}].label`),
      unit: str(item.unit, `${path}.inputs[${index}].unit`),
      hint: str(item.hint, `${path}.inputs[${index}].hint`),
    }
  })
  if (inputs.length === 0) fail(path, "判断没有可填的披露项")
  return {
    id: id as JudgmentSpec["id"],
    title: str(value.title, `${path}.title`),
    titleEn: str(value.titleEn, `${path}.titleEn`),
    verificationDate,
    claim: str(value.claim, `${path}.claim`),
    notClaimed: arr(value.notClaimed, `${path}.notClaimed`).map((item, index) =>
      str(item, `${path}.notClaimed[${index}]`),
    ),
    observedBasis: arr(value.observedBasis, `${path}.observedBasis`).map((item, index) =>
      str(item, `${path}.observedBasis[${index}]`),
    ),
    rule: str(value.rule, `${path}.rule`),
    inputs,
    skInventory2025MillionKrw:
      value.skInventory2025MillionKrw === undefined
        ? undefined
        : num(value.skInventory2025MillionKrw, `${path}.skInventory2025MillionKrw`),
    sumcoCapex2024OkuJpy:
      value.sumcoCapex2024OkuJpy === undefined
        ? undefined
        : num(value.sumcoCapex2024OkuJpy, `${path}.sumcoCapex2024OkuJpy`),
    tsmcCapex2025UsdBn:
      value.tsmcCapex2025UsdBn === undefined
        ? undefined
        : num(value.tsmcCapex2025UsdBn, `${path}.tsmcCapex2025UsdBn`),
    marginLowerExclusive:
      value.marginLowerExclusive === undefined
        ? undefined
        : num(value.marginLowerExclusive, `${path}.marginLowerExclusive`),
    marginUpperExclusive:
      value.marginUpperExclusive === undefined
        ? undefined
        : num(value.marginUpperExclusive, `${path}.marginUpperExclusive`),
  }
}

function parseScenario(value: unknown, path: string): ScenarioSpec {
  if (!isRecord(value)) fail(path, "需要对象")
  const segments = value.segments
  if (!isRecord(segments)) fail(path, "缺少分部弹性")
  const parsed = {} as ScenarioSpec["segments"]
  for (const id of SEGMENTS) {
    const entry = segments[id]
    if (!isRecord(entry)) fail(`${path}.segments.${id}`, "需要对象")
    const elasticity = num(entry.elasticity, `${path}.segments.${id}.elasticity`)
    parsed[id] = {
      elasticity,
      rationale: str(entry.rationale, `${path}.segments.${id}.rationale`),
    }
  }
  const shockStepPct = num(value.shockStepPct, `${path}.shockStepPct`)
  if (shockStepPct <= 0) fail(path, "步长必须为正")
  const shockMinPct = num(value.shockMinPct, `${path}.shockMinPct`)
  const shockMaxPct = num(value.shockMaxPct, `${path}.shockMaxPct`)
  if (shockMinPct >= shockMaxPct) fail(path, "冲击下限必须小于上限")
  if (shockStepPct > shockMaxPct - shockMinPct) fail(path, "步长不能比整个冲击区间还宽")
  return {
    id: str(value.id, `${path}.id`),
    label: str(value.label, `${path}.label`),
    disclaimer: str(value.disclaimer, `${path}.disclaimer`),
    shockMinPct,
    shockMaxPct,
    shockStepPct,
    segments: parsed,
  }
}

export function parseChain(input: unknown): ChainFile {
  if (!isRecord(input)) fail("root", "资料文件需要是对象")
  const meta = input.meta
  if (!isRecord(meta)) fail("meta", "需要对象")
  if (meta.chainId !== "semiconductors") fail("meta.chainId", "当前仅支持半导体产业链（semiconductors）")
  const companies = arr(input.companies, "companies").map((company, index) =>
    parseCompany(company, `companies[${index}]`),
  )
  if (companies.length < 16 || companies.length > 20) fail("companies", "样本公司数量须在 16 到 20 家之间")
  const ids = new Set(companies.map((company) => company.id))
  if (ids.size !== companies.length) fail("companies", "公司编号重复")
  const segments = arr(input.segments, "segments").map((segment, index) =>
    parseSegment(segment, `segments[${index}]`),
  )
  if (segments.length !== 5) fail("segments", "产业链环节须为五层")
  for (const id of SEGMENTS) {
    if (!segments.some((segment) => segment.id === id)) fail("segments", `缺少环节 ${id}`)
    if (!companies.some((company) => company.segment === id)) fail("companies", `环节 ${id} 下没有样本公司`)
  }
  const judgments = arr(input.judgments, "judgments").map((item, index) =>
    parseJudgment(item, `judgments[${index}]`),
  )
  if (judgments.length !== 3) fail("judgments", "前瞻判断须为三条")
  for (const id of JUDGMENT_IDS) {
    if (!judgments.some((item) => item.id === id)) fail("judgments", `缺少判断 ${id}`)
  }
  const inventory = judgments.find((item) => item.id === "inventory-sequence")
  const capex = judgments.find((item) => item.id === "capex-inflection")
  const margin = judgments.find((item) => item.id === "margin-path")
  if (!inventory?.skInventory2025MillionKrw) fail("judgments", "存货判断缺少 2025 年基准值")
  if (!capex?.sumcoCapex2024OkuJpy || !capex.tsmcCapex2025UsdBn) fail("judgments", "资本开支判断缺少对比基准值")
  if (margin?.marginLowerExclusive === undefined || margin.marginUpperExclusive === undefined) {
    fail("judgments", "毛利率判断缺少区间上下界")
  }
  return {
    meta: {
      chainId: "semiconductors",
      chainNameZh: str(meta.chainNameZh, "meta.chainNameZh"),
      chainNameEn: str(meta.chainNameEn, "meta.chainNameEn"),
      compiledAt: str(meta.compiledAt, "meta.compiledAt"),
      vintage: str(meta.vintage, "meta.vintage"),
      alignment: str(meta.alignment, "meta.alignment"),
      notInScope: arr(meta.notInScope, "meta.notInScope").map((item, index) =>
        str(item, `meta.notInScope[${index}]`),
      ),
      panelExpanded: meta.panelExpanded === undefined ? undefined : str(meta.panelExpanded, "meta.panelExpanded"),
      schemaVersion: meta.schemaVersion === undefined ? undefined : num(meta.schemaVersion, "meta.schemaVersion"),
      snapshotId: meta.snapshotId === undefined ? undefined : str(meta.snapshotId, "meta.snapshotId"),
      digest: meta.digest === undefined ? undefined : str(meta.digest, "meta.digest"),
    },
    gaps: arr(input.gaps, "gaps").map((item, index): Gap => {
      if (!isRecord(item)) fail(`gaps[${index}]`, "需要对象")
      return {
        topic: str(item.topic, `gaps[${index}].topic`),
        detail: str(item.detail, `gaps[${index}].detail`),
      }
    }),
    segments,
    companies,
    scenario: parseScenario(input.scenario, "scenario"),
    judgments,
  }
}
