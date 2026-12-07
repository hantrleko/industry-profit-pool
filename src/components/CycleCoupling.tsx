import { useRef } from "react"
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip"
import { useLocale, useT } from "../i18n/use-t.ts"
import {
  capexWfeBridge,
  companyInView,
  cyclePhase,
  poolYears,
  profitPoolMigration,
  type PhaseReading,
} from "../lib/cycle-analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { fill } from "../i18n/messages.ts"
import { formatPct, formatUsdMillion } from "../lib/format.ts"
import { chartTag, companyLabel, segmentLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
import type { ChainFile } from "../lib/types.ts"
import type { ViewMode } from "../lib/cycle-analytics.ts"

const PHASE_LABEL_KEY = {
  expansion: "quadExpansion",
  recovery: "quadRecovery",
  overhang: "quadOverhang",
  clearing: "quadClearing",
} as const

function niceStep(maxAbs: number): number {
  for (const step of [0.1, 0.2, 0.25, 0.5, 1]) {
    if (maxAbs / step <= 4) return step
  }
  return 2
}

interface Dot {
  reading: PhaseReading
  x: number
  y: number
  labelX: number
  labelY: number
  anchor: "middle" | "start" | "end"
  showLabel: boolean
}

function Quadrant({
  readings,
  data,
  onSelectCompany,
}: {
  readings: PhaseReading[]
  data: ChainFile
  onSelectCompany?: (companyId: string) => void
}) {
  const { locale } = useLocale()
  const t = useT()
  const containerRef = useRef<HTMLDivElement>(null)
  const { tooltipOpen, tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<PhaseReading>()

  const width = 480
  const height = 350
  const padX = 50
  const padY = 30
  const innerW = width - padX * 2
  const innerH = height - padY * 2
  let maxAbs = 0.3
  for (const reading of readings) {
    maxAbs = Math.max(maxAbs, Math.abs(reading.profitYoY), Math.abs(reading.capexYoY))
  }
  maxAbs = Math.min(maxAbs * 1.15, 1.6)
  const clamp = (v: number) => Math.max(-maxAbs, Math.min(maxAbs, v))
  const xOf = (profit: number) => padX + ((clamp(profit) + maxAbs) / (2 * maxAbs)) * innerW
  const yOf = (capex: number) => padY + innerH / 2 - (clamp(capex) / maxAbs) * (innerH / 2)
  const cx = xOf(0)
  const cy = yOf(0)

  const step = niceStep(maxAbs)
  const ticks: number[] = []
  for (let v = step; v < maxAbs; v += step) {
    ticks.push(v)
    ticks.push(-v)
  }

  // Greedy label placement so nearly every company dot gets a clean non-overlapping tag.
  const placed: Array<{ x1: number; y1: number; x2: number; y2: number }> = []
  const sortedReadings = [...readings].sort(
    (a, b) =>
      Math.hypot(b.profitYoY / maxAbs, b.capexYoY / maxAbs) - Math.hypot(a.profitYoY / maxAbs, a.capexYoY / maxAbs),
  )

  const dots: Dot[] = sortedReadings.map((reading) => {
    const x = xOf(reading.profitYoY)
    const y = yOf(reading.capexYoY)
    const text = chartTag(reading.company)
    const estW = text.length * 6.2 + 6
    const estH = 12
    const candidates: Array<{ lx: number; ly: number; anchor: "middle" | "start" | "end"; x1: number; x2: number }> = [
      { lx: x, ly: y - 11, anchor: "middle", x1: x - estW / 2, x2: x + estW / 2 },
      { lx: x + 10, ly: y + 3, anchor: "start", x1: x + 10, x2: x + 10 + estW },
      { lx: x - 10, ly: y + 3, anchor: "end", x1: x - 10 - estW, x2: x - 10 },
      { lx: x, ly: y + 19, anchor: "middle", x1: x - estW / 2, x2: x + estW / 2 },
    ]
    let chosen: { lx: number; ly: number; anchor: "middle" | "start" | "end" } | null = null
    for (const cand of candidates) {
      const box = { x1: cand.x1, y1: cand.ly - estH, x2: cand.x2, y2: cand.ly + 2 }
      if (box.x1 < padX - 8 || box.x2 > padX + innerW + 8 || box.y1 < padY - 4 || box.y2 > padY + innerH + 4) continue
      const collides = placed.some(
        (other) => !(box.x2 < other.x1 || box.x1 > other.x2 || box.y2 < other.y1 || box.y1 > other.y2),
      )
      if (!collides) {
        placed.push(box)
        chosen = { lx: cand.lx, ly: cand.ly, anchor: cand.anchor }
        break
      }
    }
    return {
      reading,
      x,
      y,
      labelX: chosen?.lx ?? x,
      labelY: chosen?.ly ?? y - 11,
      anchor: chosen?.anchor ?? "middle",
      showLabel: chosen !== null,
    }
  })

  const showFor = (reading: PhaseReading, x: number, y: number) => {
    const box = containerRef.current?.getBoundingClientRect()
    if (!box) return
    showTooltip({
      tooltipData: reading,
      tooltipLeft: (x / width) * box.width + 10,
      tooltipTop: (y / height) * box.height - 8,
    })
  }

  const onMove = (event: React.MouseEvent<SVGSVGElement>) => {
    const svg = event.currentTarget.getBoundingClientRect()
    const mx = ((event.clientX - svg.left) / svg.width) * width
    const myVb = ((event.clientY - svg.top) / svg.height) * height
    let best: Dot | null = null
    let bestDist = 30
    for (const dot of dots) {
      const d = Math.hypot(dot.x - mx, dot.y - myVb)
      if (d < bestDist) {
        bestDist = d
        best = dot
      }
    }
    if (best) {
      showFor(best.reading, best.x, best.y)
    } else {
      hideTooltip()
    }
  }

  const pick = (reading: PhaseReading) => {
    if (onSelectCompany) {
      onSelectCompany(reading.company.id)
      return
    }
    patchShare({ duelLeft: reading.company.id })
    document.getElementById("duel-section")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div ref={containerRef} className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={t.cycleTitle}
        onMouseMove={onMove}
        onMouseLeave={() => hideTooltip()}
      >
        <rect x={padX} y={padY} width={innerW} height={innerH} className="quad-frame" />
        {/* Soft editorial quadrant washes */}
        <rect x={cx} y={padY} width={innerW / 2} height={innerH / 2} fill="rgba(31, 122, 90, 0.055)" />
        <rect x={padX} y={padY} width={innerW / 2} height={innerH / 2} fill="rgba(184, 74, 39, 0.05)" />
        <rect x={padX} y={cy} width={innerW / 2} height={innerH / 2} fill="rgba(192, 57, 43, 0.055)" />
        <rect x={cx} y={cy} width={innerW / 2} height={innerH / 2} fill="rgba(43, 108, 176, 0.05)" />
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={xOf(tick)} y1={padY} x2={xOf(tick)} y2={padY + innerH} className="quad-grid" />
            <line x1={padX} y1={yOf(tick)} x2={padX + innerW} y2={yOf(tick)} className="quad-grid" />
            <text x={xOf(tick)} y={cy + 12} textAnchor="middle" className="quad-tick">
              {formatPct(tick, locale)}
            </text>
            <text x={cx + 4} y={yOf(tick) - 3} className="quad-tick">
              {formatPct(tick, locale)}
            </text>
          </g>
        ))}
        <line x1={padX} y1={cy} x2={padX + innerW} y2={cy} className="quad-axis" />
        <line x1={cx} y1={padY} x2={cx} y2={padY + innerH} className="quad-axis" />
        <text x={padX + innerW - 8} y={padY + 15} textAnchor="end" className="quad-label" style={{ fill: "#1f7a5a" }}>
          {t.quadExpansion}
        </text>
        <text x={padX + innerW - 8} y={padY + innerH - 8} textAnchor="end" className="quad-label" style={{ fill: "#2b6cb0" }}>
          {t.quadRecovery}
        </text>
        <text x={padX + 8} y={padY + 15} className="quad-label" style={{ fill: "#b84a27" }}>
          {t.quadOverhang}
        </text>
        <text x={padX + 8} y={padY + innerH - 8} className="quad-label" style={{ fill: "#c0392b" }}>
          {t.quadClearing}
        </text>
        {dots.map((dot) => (
          <g key={dot.reading.company.id}>
            <circle
              cx={dot.x}
              cy={dot.y}
              r={6.8}
              fill={SEGMENT_COLOR[dot.reading.company.segment]}
              className="quad-dot"
              role="button"
              tabIndex={0}
              aria-label={`${companyLabel(dot.reading.company, locale)} · ${t[PHASE_LABEL_KEY[dot.reading.phase]]} · ${t.quadX} ${formatPct(dot.reading.profitYoY, locale)} · ${t.quadY} ${formatPct(dot.reading.capexYoY, locale)}`}
              onClick={() => pick(dot.reading)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  pick(dot.reading)
                }
              }}
              onFocus={() => showFor(dot.reading, dot.x, dot.y)}
              onBlur={() => hideTooltip()}
            />
            {dot.showLabel ? (
              <text x={dot.labelX} y={dot.labelY} textAnchor={dot.anchor} className="quad-dotlabel">
                {chartTag(dot.reading.company)}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
      {tooltipOpen && tooltipData ? (
        <TooltipWithBounds
          key={tooltipData.company.id}
          left={tooltipLeft}
          top={tooltipTop}
          style={{
            ...defaultStyles,
            background: "#ffffff",
            color: "#181715",
            border: "1px solid #e2d9c9",
            borderRadius: "0.55rem",
            boxShadow: "0 10px 26px -12px rgba(24,23,21,0.25)",
            padding: "0.5rem 0.65rem",
            fontSize: "12px",
            lineHeight: 1.45,
          }}
        >
          <p className="font-semibold">
            {companyLabel(tooltipData.company, locale)}
            <span className="ml-1.5 font-mono text-[11px] text-faint">{tooltipData.company.ticker}</span>
          </p>
          <p className="text-muted">
            {segmentLabel(data.segments.find((s) => s.id === tooltipData.company.segment) ?? data.segments[0], locale)}
            {" · "}
            {t[PHASE_LABEL_KEY[tooltipData.phase]]}
          </p>
          <p className="font-mono text-[11px]">
            {t.quadX} {formatPct(tooltipData.profitYoY, locale)} · {t.quadY} {formatPct(tooltipData.capexYoY, locale)}
          </p>
        </TooltipWithBounds>
      ) : null}
    </div>
  )
}

function MigrationRibbons({
  companies,
  data,
  basis,
  title,
}: {
  companies: ChainFile["companies"]
  data: ChainFile
  basis: "grossProfit" | "operatingProfit"
  title: string
}) {
  const { locale } = useLocale()
  const t = useT()
  const years = poolYears(companies).filter((year) => profitPoolMigration(companies, basis, year) !== null)
  if (years.length === 0) return null
  const rowsByYear = years.map((year) => ({ year, rows: profitPoolMigration(companies, basis, year) ?? [] }))
  const latest = rowsByYear.at(-1)

  return (
    <article>
      <h3 className="kicker">{title}</h3>
      <ul className="mt-2.5 space-y-2">
        {rowsByYear.map(({ year, rows }) => {
          const coverage = rows.reduce((sum, row) => sum + row.companyCount, 0)
          return (
            <li key={year} className="mig-row">
              <span className="mig-year font-mono">{year}</span>
              <span className="mig-track">
                {rows.map((row) => (
                  <span
                    key={row.segment}
                    className="mig-seg"
                    style={{ width: `${row.share * 100}%`, background: SEGMENT_COLOR[row.segment] }}
                    role="img"
                    aria-label={fill(t.migShareOf, {
                      segment: segmentLabel(data.segments.find((s) => s.id === row.segment) ?? data.segments[0], locale),
                      share: formatPct(row.share, locale),
                      year: String(year),
                    })}
                  />
                ))}
              </span>
              <span className="mig-cov font-mono" title={fill(t.migCoverage, { year: String(year), count: String(coverage) })}>
                {coverage}
              </span>
            </li>
          )
        })}
      </ul>
      {latest ? (
        <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1">
          {latest.rows.map((row) => (
            <li key={row.segment} className="flex items-center gap-1.5 font-mono text-[11px] text-paper">
              <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: SEGMENT_COLOR[row.segment] }} />
              {segmentLabel(data.segments.find((s) => s.id === row.segment) ?? data.segments[0], locale)}
              <span className="text-muted">{formatPct(row.share, locale)}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-2 text-[11px] leading-relaxed text-faint">{t.migCoverageNote}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-faint">{t.cycleOpNote}</p>
    </article>
  )
}

export function CycleCoupling({
  data,
  view,
  onSelectCompany,
}: {
  data: ChainFile
  view: ViewMode
  onSelectCompany?: (companyId: string) => void
}) {
  const { locale } = useLocale()
  const t = useT()
  const companies = data.companies.filter((company) => companyInView(company, view))
  const readings = companies
    .map((company) => cyclePhase(company))
    .filter((reading): reading is PhaseReading => reading !== null)

  const years = poolYears(companies)
  const latestYear = years.at(-1)
  const bridge = latestYear === undefined || view !== "five" ? null : capexWfeBridge(data.companies, latestYear)

  return (
    <section id="cycle-coupling-section" className="panel space-y-4 p-4 md:p-6" aria-labelledby="cycle-coupling-heading">
      <div>
        <h2 id="cycle-coupling-heading" className="section-title">
          {t.cycleTitle}
        </h2>
        <p className="section-lede">{t.cycleLede}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          {readings.length === 0 ? (
            <p role="status" className="empty-inline text-sm text-muted">
              {t.quadEmpty}
            </p>
          ) : (
            <Quadrant readings={readings} data={data} onSelectCompany={onSelectCompany} />
          )}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-faint">
            <span>{t.quadX}</span>
            <span>{t.quadY}</span>
          </div>
          <p className="mt-1 font-mono text-[11px] text-faint">{t.quadPickHint}</p>
        </div>
        <div className="flex flex-col justify-between gap-5 border-t border-line pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <MigrationRibbons companies={companies} data={data} basis="grossProfit" title={t.migGrossTitle} />
          {bridge ? (
            <article className="rounded-lg border border-line bg-bg p-4">
              <h3 className="kicker">{t.diagCapexWfe}</h3>
              <p className="mt-1.5 font-mono text-3xl font-semibold text-paper">{bridge.ratio.toFixed(2)}×</p>
              <p className="mt-1 font-mono text-xs text-muted">
                {formatUsdMillion(bridge.devicesCapexUsdMillion, locale)} / {formatUsdMillion(bridge.equipmentRevenueUsdMillion, locale)} · {bridge.axisYear}
              </p>
            </article>
          ) : null}
        </div>
      </div>
    </section>
  )
}
