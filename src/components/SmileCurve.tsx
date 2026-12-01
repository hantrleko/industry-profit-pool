import { useRef } from "react"
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip"
import { useLocale, useT } from "../i18n/use-t.ts"
import { marginSeries } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { companyInView, latestPoolUsd, segmentsForView } from "../lib/cycle-analytics.ts"
import { formatPct, formatUsdMillion } from "../lib/format.ts"
import { companyLabel, segmentLabel } from "../lib/labels.ts"
import type { ChainFile, Company } from "../lib/types.ts"
import type { ViewMode } from "../lib/cycle-analytics.ts"

interface Bubble {
  company: Company
  layerIndex: number
  x: number
  y: number
  r: number
  marginPct: number
  proxy: boolean
  poolUsd: number | null
  fiscalLabel: string
}

interface TooltipData {
  bubble: Bubble
}

/**
 * The value-chain smile curve: chain position on x, latest gross margin on y,
 * bubble area the latest profit pool. Hollow bubbles are operating-margin
 * proxies where no gross margin is disclosed. The polyline joins layer medians;
 * it is a shape reference, not a fit.
 */
export function SmileCurve({ data, view }: { data: ChainFile; view: ViewMode }) {
  const { locale } = useLocale()
  const t = useT()
  const containerRef = useRef<HTMLDivElement>(null)
  const { tooltipOpen, tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<TooltipData>()

  const order = segmentsForView(view)
  const companies = data.companies.filter((company) => companyInView(company, view))

  const width = 660
  const height = 360
  const padX = 54
  const padY = 30
  const innerW = width - padX - 26
  const innerH = height - padY - 46
  const colW = innerW / order.length

  const entries: Array<{ company: Company; marginPct: number; proxy: boolean; poolUsd: number | null; fiscalLabel: string; layerIndex: number }> = []
  for (const company of companies) {
    const margin = marginSeries(company).at(-1)
    if (!margin) continue
    entries.push({
      company,
      marginPct: margin.point.value,
      proxy: margin.operatingProxy,
      poolUsd: latestPoolUsd(company),
      fiscalLabel: margin.point.fiscalLabel,
      layerIndex: order.indexOf(company.segment),
    })
  }
  if (entries.length === 0) return null

  const yMax = Math.min(90, Math.max(...entries.map((entry) => entry.marginPct)) * 1.12 + 4)
  const yOf = (pct: number) => padY + innerH - (Math.max(0, Math.min(yMax, pct)) / yMax) * innerH
  const poolMax = Math.max(...entries.map((entry) => entry.poolUsd ?? 0), 1)
  const rOf = (poolUsd: number | null) => (poolUsd === null ? 5 : 5 + Math.sqrt(poolUsd / poolMax) * 15)

  // Spread companies inside a layer column with deterministic jitter.
  const perLayer = new Map<number, number>()
  const bubbles: Bubble[] = entries.map((entry) => {
    const count = perLayer.get(entry.layerIndex) ?? 0
    perLayer.set(entry.layerIndex, count + 1)
    const siblings = companies.filter((company) => company.segment === entry.company.segment).length
    const cx = padX + (entry.layerIndex + 0.5) * colW
    const spread = Math.min(colW * 0.62, siblings * 16)
    const offset = siblings <= 1 ? 0 : ((count / (siblings - 1)) - 0.5) * spread
    return {
      company: entry.company,
      layerIndex: entry.layerIndex,
      x: cx + offset,
      y: yOf(entry.marginPct),
      r: rOf(entry.poolUsd),
      marginPct: entry.marginPct,
      proxy: entry.proxy,
      poolUsd: entry.poolUsd,
      fiscalLabel: entry.fiscalLabel,
    }
  })

  const medians = order
    .map((segment, index) => {
      const inLayer = bubbles.filter((bubble) => bubble.layerIndex === index).map((bubble) => bubble.marginPct)
      if (inLayer.length === 0) return null
      inLayer.sort((a, b) => a - b)
      const median = inLayer.length % 2 === 1 ? inLayer[(inLayer.length - 1) / 2] : (inLayer[inLayer.length / 2 - 1] + inLayer[inLayer.length / 2]) / 2
      return { x: padX + (index + 0.5) * colW, y: yOf(median), segment }
    })
    .filter((point): point is { x: number; y: number; segment: (typeof order)[number] } => point !== null)

  const yTicks = [0, 20, 40, 60, 80].filter((tick) => tick <= yMax)
  const proxyCount = bubbles.filter((bubble) => bubble.proxy).length

  const showFor = (bubble: Bubble) => {
    const box = containerRef.current?.getBoundingClientRect()
    if (!box) return
    showTooltip({
      tooltipData: { bubble },
      tooltipLeft: (bubble.x / width) * box.width + 10,
      tooltipTop: (bubble.y / height) * box.height - 8,
    })
  }

  return (
    <section className="panel space-y-4 p-4 md:p-5" aria-labelledby="smile-heading">
      <div>
        <h2 id="smile-heading" className="section-title">
          {t.smileTitle}
        </h2>
        <p className="section-lede">{t.smileLede}</p>
      </div>
      <div ref={containerRef} className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label={t.smileTitle} onMouseLeave={() => hideTooltip()}>
          {yTicks.map((tick) => (
            <g key={tick}>
              <line x1={padX} y1={yOf(tick)} x2={padX + innerW} y2={yOf(tick)} className="quad-grid" />
              <text x={padX - 8} y={yOf(tick) + 3} textAnchor="end" className="quad-tick">
                {tick}%
              </text>
            </g>
          ))}
          {order.map((segment, index) => (
            <text key={segment} x={padX + (index + 0.5) * colW} y={height - 24} textAnchor="middle" className="quad-label">
              {segmentLabel(data.segments.find((s) => s.id === segment) ?? data.segments[0], locale)}
            </text>
          ))}
          {medians.length > 1 ? (
            <polyline
              fill="none"
              stroke="var(--color-mist)"
              strokeWidth="1.6"
              strokeDasharray="5 4"
              strokeLinejoin="round"
              points={medians.map((point) => `${point.x},${point.y}`).join(" ")}
            />
          ) : null}
          {medians.map((point) => (
            <circle key={point.segment} cx={point.x} cy={point.y} r={3.4} fill="var(--color-mist)" />
          ))}
          {bubbles.map((bubble) => (
            <g key={bubble.company.id}>
              <circle
                cx={bubble.x}
                cy={bubble.y}
                r={bubble.r}
                fill={bubble.proxy ? "transparent" : SEGMENT_COLOR[bubble.company.segment]}
                fillOpacity={bubble.proxy ? 0 : 0.75}
                stroke={SEGMENT_COLOR[bubble.company.segment]}
                strokeWidth={bubble.proxy ? 1.8 : 1}
                className="smile-bubble"
                onMouseMove={() => showFor(bubble)}
                onClick={() => showFor(bubble)}
              >
                <title>
                  {`${companyLabel(bubble.company, locale)} · ${formatPct(bubble.marginPct / 100, locale)}${bubble.proxy ? ` (${t.smileProxy})` : ""}`}
                </title>
              </circle>
              <text x={bubble.x + bubble.r + 3} y={bubble.y + 3} className="quad-dotlabel smile-ticklabel">
                {bubble.company.ticker}
              </text>
            </g>
          ))}
        </svg>
        {tooltipOpen && tooltipData ? (
          <TooltipWithBounds
            key={tooltipData.bubble.company.id}
            left={tooltipLeft}
            top={tooltipTop}
            style={{ ...defaultStyles, background: "var(--color-panel-2)", color: "var(--color-paper)", border: "1px solid var(--color-line)", borderRadius: "0.55rem", padding: "0.45rem 0.6rem", fontSize: "12px", lineHeight: 1.4 }}
          >
            <p className="font-medium">
              {companyLabel(tooltipData.bubble.company, locale)}
              <span className="ml-1 font-mono text-[11px] text-faint">{tooltipData.bubble.company.ticker}</span>
            </p>
            <p className="font-mono text-[11px]">
              {formatPct(tooltipData.bubble.marginPct / 100, locale)}
              {tooltipData.bubble.proxy ? ` · ${t.smileProxy}` : ""} · {tooltipData.bubble.fiscalLabel}
            </p>
            {tooltipData.bubble.poolUsd !== null ? (
              <p className="font-mono text-[11px] text-muted">{formatUsdMillion(tooltipData.bubble.poolUsd, locale)}</p>
            ) : null}
          </TooltipWithBounds>
        ) : null}
      </div>
      <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-faint">
        <span>
          <span className="smile-hollow-key" aria-hidden="true" /> = {t.smileProxy}（{proxyCount}）
        </span>
        <span>— - — = {t.smileMedian}</span>
      </p>
    </section>
  )
}
