import { useRef, useState } from "react"
import { useTooltip, TooltipWithBounds, defaultStyles } from "@visx/tooltip"
import { useLocale, useT } from "../i18n/use-t.ts"
import { marginSeries } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { companyInView, latestPoolUsd, segmentsForView } from "../lib/cycle-analytics.ts"
import { formatPct, formatUsdMillion } from "../lib/format.ts"
import { chartTag, companyLabel, segmentLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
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
  labelX: number
  labelY: number
  anchor: "start" | "end" | "middle"
  shifted: boolean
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
export function SmileCurve({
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
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoverLayer, setHoverLayer] = useState<number | null>(null)
  const { tooltipOpen, tooltipData, tooltipLeft, tooltipTop, showTooltip, hideTooltip } = useTooltip<TooltipData>()

  const order = segmentsForView(view)
  const companies = data.companies.filter((company) => companyInView(company, view))

  const width = 760
  const height = 390
  const padX = 54
  const padY = 34
  const innerW = width - padX - 42
  const innerH = height - padY - 54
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

  const yMax = Math.min(92, Math.max(...entries.map((entry) => entry.marginPct)) * 1.14 + 4)
  const yOf = (pct: number) => padY + innerH - (Math.max(0, Math.min(yMax, pct)) / yMax) * innerH
  const poolMax = Math.max(...entries.map((entry) => entry.poolUsd ?? 0), 1)
  const rOf = (poolUsd: number | null) => (poolUsd === null ? 6 : 6 + Math.sqrt(poolUsd / poolMax) * 16)

  // Group by layer and sort by margin descending for deterministic, non-overlapping spread.
  const grouped = new Map<number, typeof entries>()
  for (const entry of entries) {
    const list = grouped.get(entry.layerIndex) ?? []
    list.push(entry)
    grouped.set(entry.layerIndex, list)
  }

  const bubbles: Bubble[] = []
  for (const [layerIndex, list] of grouped.entries()) {
    list.sort((a, b) => b.marginPct - a.marginPct)
    const cx = padX + (layerIndex + 0.5) * colW
    const count = list.length
    const spread = Math.min(colW * 0.56, Math.max(0, count - 1) * 22)
    const layerBubbles: Bubble[] = list.map((entry, idx) => {
      const offset = count <= 1 ? 0 : ((idx / (count - 1)) - 0.5) * spread
      const x = cx + offset
      const y = yOf(entry.marginPct)
      const r = rOf(entry.poolUsd)
      const placeLeft = layerIndex === order.length - 1 || (idx === 0 && count > 2)
      return {
        company: entry.company,
        layerIndex,
        x,
        y,
        r,
        marginPct: entry.marginPct,
        proxy: entry.proxy,
        poolUsd: entry.poolUsd,
        fiscalLabel: entry.fiscalLabel,
        labelX: placeLeft ? x - r - 5 : x + r + 5,
        labelY: y + 3,
        anchor: placeLeft ? "end" : "start",
        shifted: false,
      }
    })

    // De-collide label Y positions within the layer column.
    layerBubbles.sort((a, b) => a.labelY - b.labelY)
    const minGap = 13
    for (let i = 1; i < layerBubbles.length; i++) {
      const prev = layerBubbles[i - 1]
      const curr = layerBubbles[i]
      if (!prev || !curr) continue
      if (Math.abs(prev.labelX - curr.labelX) < 62 && curr.labelY - prev.labelY < minGap) {
        curr.labelY = prev.labelY + minGap
        curr.shifted = true
      }
    }
    bubbles.push(...layerBubbles)
  }

  const medians = order
    .map((segment, index) => {
      const inLayer = bubbles.filter((bubble) => bubble.layerIndex === index).map((bubble) => bubble.marginPct)
      if (inLayer.length === 0) return null
      inLayer.sort((a, b) => a - b)
      const median = inLayer.length % 2 === 1 ? inLayer[(inLayer.length - 1) / 2] : (inLayer[inLayer.length / 2 - 1] + inLayer[inLayer.length / 2]) / 2
      return { x: padX + (index + 0.5) * colW, y: yOf(median), median, segment }
    })
    .filter((point): point is { x: number; y: number; median: number; segment: (typeof order)[number] } => point !== null)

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

  const pickBubble = (bubble: Bubble) => {
    patchShare({ segment: bubble.company.segment })
    if (onSelectCompany) onSelectCompany(bubble.company.id)
    else showFor(bubble)
  }

  return (
    <section className="panel space-y-4 p-4 md:p-6" aria-labelledby="smile-heading">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="smile-heading" className="section-title">
            {t.smileTitle}
          </h2>
          <p className="section-lede">{t.smileSparkSub}</p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-faint">
          <span>
            <span className="smile-hollow-key" aria-hidden="true" /> {t.smileProxy} ({proxyCount})
          </span>
          <span>— - — {t.smileMedian}</span>
        </div>
      </div>
      <div ref={containerRef} className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="img"
          aria-label={t.smileTitle}
          onMouseLeave={() => {
            setHoverLayer(null)
            hideTooltip()
          }}
        >
          {order.map((segment, index) => (
            <rect
              key={`col-${segment}`}
              x={padX + index * colW}
              y={padY}
              width={colW}
              height={innerH}
              fill={
                hoverLayer === index
                  ? "rgba(184, 74, 39, 0.06)"
                  : index % 2 === 0
                    ? "rgba(239, 233, 222, 0.36)"
                    : "transparent"
              }
            />
          ))}
          {yTicks.map((tick) => (
            <g key={tick}>
              <line x1={padX} y1={yOf(tick)} x2={padX + innerW} y2={yOf(tick)} className="quad-grid" />
              <text x={padX - 10} y={yOf(tick) + 3} textAnchor="end" className="quad-tick">
                {tick}%
              </text>
            </g>
          ))}
          {order.map((segment, index) => (
            <g key={segment}>
              <text x={padX + (index + 0.5) * colW} y={height - 26} textAnchor="middle" className="quad-label" style={{ fill: SEGMENT_COLOR[segment] }}>
                {segmentLabel(data.segments.find((s) => s.id === segment) ?? data.segments[0], locale)}
              </text>
              {medians.find((m) => m.segment === segment) ? (
                <text x={padX + (index + 0.5) * colW} y={height - 11} textAnchor="middle" className="quad-tick">
                  {t.heroMarginShort} {medians.find((m) => m.segment === segment)!.median.toFixed(0)}%
                </text>
              ) : null}
            </g>
          ))}
          {medians.length > 1 ? (
            <polyline
              fill="none"
              stroke="#524e47"
              strokeWidth="1.6"
              strokeDasharray="5 4"
              strokeLinejoin="round"
              opacity={0.55}
              points={medians.map((point) => `${point.x},${point.y}`).join(" ")}
            />
          ) : null}
          {medians.map((point) => (
            <circle key={point.segment} cx={point.x} cy={point.y} r={3.2} fill="#524e47" opacity={0.65} />
          ))}
          {bubbles.map((bubble) => {
            const dimmed = hoverLayer !== null && hoverLayer !== bubble.layerIndex
            return (
              <g key={bubble.company.id} style={{ opacity: dimmed ? 0.34 : 1, transition: "opacity 160ms ease" }}>
                {bubble.shifted ? (
                  <line
                    x1={bubble.x}
                    y1={bubble.y}
                    x2={bubble.labelX + (bubble.anchor === "end" ? 2 : -2)}
                    y2={bubble.labelY - 3}
                    stroke={SEGMENT_COLOR[bubble.company.segment]}
                    strokeWidth={0.8}
                    opacity={0.55}
                  />
                ) : null}
                <circle
                  cx={bubble.x}
                  cy={bubble.y}
                  r={bubble.r}
                  fill={bubble.proxy ? "#ffffff" : SEGMENT_COLOR[bubble.company.segment]}
                  fillOpacity={bubble.proxy ? 0.92 : 0.78}
                  stroke={SEGMENT_COLOR[bubble.company.segment]}
                  strokeWidth={bubble.proxy ? 2.2 : 1.2}
                  className="smile-bubble"
                  onMouseMove={() => {
                    setHoverLayer(bubble.layerIndex)
                    showFor(bubble)
                  }}
                  onClick={() => pickBubble(bubble)}
                >
                  <title>
                    {`${companyLabel(bubble.company, locale)} · ${formatPct(bubble.marginPct / 100, locale)}${bubble.proxy ? ` (${t.smileProxy})` : ""}`}
                  </title>
                </circle>
                <text
                  x={bubble.labelX}
                  y={bubble.labelY}
                  textAnchor={bubble.anchor}
                  className="quad-dotlabel smile-ticklabel"
                >
                  {chartTag(bubble.company)}
                </text>
              </g>
            )
          })}
        </svg>
        {tooltipOpen && tooltipData ? (
          <TooltipWithBounds
            key={tooltipData.bubble.company.id}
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
              {companyLabel(tooltipData.bubble.company, locale)}
              <span className="ml-1.5 font-mono text-[11px] text-faint">{tooltipData.bubble.company.ticker}</span>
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
    </section>
  )
}
