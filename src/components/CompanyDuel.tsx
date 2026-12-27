import { Link } from "react-router-dom"
import { useShareHash } from "../lib/use-share.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { fill } from "../i18n/messages.ts"
import { latestPoint, marginSeries, metricOf, poolRow, toUsd } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import {
  capexIntensitySeries,
  inventoryRevenueSpread,
  profitCoverageSeries,
} from "../lib/cycle-analytics.ts"
import { formatPct, formatUsdMillion } from "../lib/format.ts"
import { companyLabel, segmentLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
import { useShare } from "../lib/use-share.ts"
import type { ChainFile, Company } from "../lib/types.ts"

interface DuelMetrics {
  revenueUsd: number | null
  poolUsd: number | null
  poolBasis: string
  margin: number | null
  coverage: number | null
  intensity: number | null
  spread: number | null
}

function metricsOf(company: Company): DuelMetrics {
  const revenueMetric = metricOf(company, "revenue")
  const revenuePoint = latestPoint(company, "revenue")
  const revenueUsd = revenuePoint && revenueMetric ? (toUsd(revenuePoint, revenueMetric.unit)?.usdMillion ?? null) : null
  const pool = poolRow(company)
  const margins = marginSeries(company)
  const coverage = profitCoverageSeries(company).at(-1)?.value ?? null
  const intensity = capexIntensitySeries(company).at(-1)?.value ?? null
  const spread = inventoryRevenueSpread(company).at(-1)?.spreadPp ?? null
  return {
    revenueUsd,
    poolUsd: pool.usd?.usdMillion ?? null,
    poolBasis: company.poolBasis,
    margin: margins.at(-1)?.point.value ?? null,
    coverage,
    intensity,
    spread,
  }
}

function CompanySelect({
  id,
  value,
  companies,
  data,
  onChange,
}: {
  id: string
  value: string
  companies: Company[]
  data: ChainFile
  onChange: (id: string) => void
}) {
  const { locale } = useLocale()
  const segments = data.segments.filter((segment) => companies.some((company) => company.segment === segment.id))
  return (
    <select
      id={id}
      className="field"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {segments.map((segment) => (
        <optgroup key={segment.id} label={segmentLabel(segment, locale)}>
          {companies
            .filter((company) => company.segment === segment.id)
            .map((company) => (
              <option key={company.id} value={company.id}>
                {companyLabel(company, locale)}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  )
}

export function CompanyDuel({
  data,
  onInspect,
}: {
  data: ChainFile
  onInspect?: (companyId: string) => void
}) {
  const { locale } = useLocale()
  const t = useT()
  const share = useShare()
  const hash = useShareHash()
  const companies = data.companies
  const fallbackLeft = companies.find((company) => company.id === "nvda")?.id ?? companies[0]?.id ?? ""
  const fallbackRight = companies.find((company) => company.id === "tsmc")?.id ?? companies[1]?.id ?? ""
  const leftId = share.duelLeft && companies.some((company) => company.id === share.duelLeft) ? share.duelLeft : fallbackLeft
  const rightId = share.duelRight && companies.some((company) => company.id === share.duelRight) ? share.duelRight : fallbackRight
  const left = companies.find((company) => company.id === leftId)
  const right = companies.find((company) => company.id === rightId)
  if (!left || !right) return null
  const lm = metricsOf(left)
  const rm = metricsOf(right)

  const rows: Array<{ key: string; label: string; left: string; right: string; leftNum: number | null; rightNum: number | null }> = [
    {
      key: "revenue",
      label: t.colRevenue,
      left: lm.revenueUsd === null ? "—" : formatUsdMillion(lm.revenueUsd, locale),
      right: rm.revenueUsd === null ? "—" : formatUsdMillion(rm.revenueUsd, locale),
      leftNum: lm.revenueUsd,
      rightNum: rm.revenueUsd,
    },
    {
      key: "pool",
      label: t.colPool,
      left: lm.poolUsd === null ? "—" : formatUsdMillion(lm.poolUsd, locale),
      right: rm.poolUsd === null ? "—" : formatUsdMillion(rm.poolUsd, locale),
      leftNum: lm.poolUsd,
      rightNum: rm.poolUsd,
    },
    {
      key: "margin",
      label: t.metricMargin,
      left: lm.margin === null ? "—" : `${lm.margin.toFixed(1)}%`,
      right: rm.margin === null ? "—" : `${rm.margin.toFixed(1)}%`,
      leftNum: lm.margin,
      rightNum: rm.margin,
    },
    {
      key: "coverage",
      label: t.duelCoverage,
      left: lm.coverage === null ? "—" : `${lm.coverage.toFixed(2)}×`,
      right: rm.coverage === null ? "—" : `${rm.coverage.toFixed(2)}×`,
      leftNum: lm.coverage,
      rightNum: rm.coverage,
    },
    {
      key: "intensity",
      label: t.duelIntensity,
      left: lm.intensity === null ? "—" : formatPct(lm.intensity / 100, locale),
      right: rm.intensity === null ? "—" : formatPct(rm.intensity / 100, locale),
      leftNum: lm.intensity,
      rightNum: rm.intensity,
    },
    {
      key: "spread",
      label: t.duelSpread,
      left: lm.spread === null ? "—" : `${lm.spread >= 0 ? "+" : ""}${lm.spread.toFixed(1)}pp`,
      right: rm.spread === null ? "—" : `${rm.spread >= 0 ? "+" : ""}${rm.spread.toFixed(1)}pp`,
      leftNum: lm.spread,
      rightNum: rm.spread,
    },
  ]

  // Auto-generate sharp, strictly data-driven editorial verdict for any chosen pair.
  let verdictText: string | null = null
  if (left.id !== right.id && lm.margin !== null && rm.margin !== null) {
    const leftRicher = lm.margin >= rm.margin
    const richer = leftRicher ? left : right
    const gap = Math.abs(lm.margin - rm.margin).toFixed(1)
    let heavyNote = ""
    if (lm.coverage !== null && rm.coverage !== null && lm.coverage > 0 && rm.coverage > 0) {
      const leftLighter = lm.coverage >= rm.coverage
      const lighter = leftLighter ? left : right
      const heavier = leftLighter ? right : left
      const mult = (Math.max(lm.coverage, rm.coverage) / Math.min(lm.coverage, rm.coverage)).toFixed(1)
      heavyNote = fill(t.duelVerdictCov, {
        lighter: companyLabel(lighter, locale),
        heavier: companyLabel(heavier, locale),
        mult,
      })
    } else if (lm.revenueUsd && rm.revenueUsd && lm.poolUsd && rm.poolUsd && lm.poolUsd > 0 && rm.poolUsd > 0) {
      const leftBigger = lm.revenueUsd >= rm.revenueUsd
      const bigger = leftBigger ? left : right
      const revMult = (Math.max(lm.revenueUsd, rm.revenueUsd) / Math.min(lm.revenueUsd, rm.revenueUsd)).toFixed(1)
      const poolMult = (leftBigger ? lm.poolUsd / rm.poolUsd : rm.poolUsd / lm.poolUsd).toFixed(1)
      heavyNote = fill(t.duelVerdictScale, {
        bigger: companyLabel(bigger, locale),
        revMult,
        poolMult,
      })
    }
    if (heavyNote) {
      verdictText = fill(t.duelVerdictTemplate, {
        richer: companyLabel(richer, locale),
        gap,
        heavyNote,
      })
    }
  }

  const leftColor = SEGMENT_COLOR[left.segment]
  const rightColor = SEGMENT_COLOR[right.segment]

  const presets = [
    { left: "nvda", right: "tsmc", title: t.duelPresetNvdaTsmc, sub: t.duelPresetNvdaTsmcSub },
    { left: "apple", right: "hon-hai", title: t.duelPresetAaplHh, sub: t.duelPresetAaplHhSub },
    { left: "asml", right: "sumco", title: t.duelPresetAsmlSumco, sub: t.duelPresetAsmlSumcoSub },
    { left: "sk-hynix", right: "micron", title: t.duelPresetHynixMu, sub: t.duelPresetHynixMuSub },
  ].filter(
    (preset) =>
      companies.some((company) => company.id === preset.left) &&
      companies.some((company) => company.id === preset.right),
  )

  return (
    <section id="duel-section" className="arena-band space-y-5 p-5 md:p-7" aria-labelledby="duel-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="kicker">{t.duelArenaKicker}</p>
          <h2 id="duel-heading" className="section-title mt-1">
            {t.duelTitle}
          </h2>
          <p className="section-lede">{t.duelLede}</p>
          <Link to={{pathname:"/expectations/compare",hash}} className="rs-link">
            {locale==="zh"?"同日比较隐含要求":"Compare implied growth"} · NVDA / AMD / AVGO →
          </Link>
        </div>
        <button
          type="button"
          className="arena-btn press shrink-0"
          onClick={() => patchShare({ duelLeft: rightId, duelRight: leftId })}
        >
          ⇄ {t.duelSwap}
        </button>
      </div>

      {presets.length > 0 ? (
        <div>
          <p className="control-label">{t.duelPresetsLabel}</p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {presets.map((preset) => {
              const active = leftId === preset.left && rightId === preset.right
              return (
                <button
                  key={`${preset.left}-${preset.right}`}
                  type="button"
                  aria-pressed={active}
                  className={`preset-chip press${active ? " preset-chip-on" : ""}`}
                  onClick={() => patchShare({ duelLeft: preset.left, duelRight: preset.right })}
                >
                  <span className="text-sm font-semibold text-paper">{preset.title}</span>
                  <span className="mt-0.5 text-xs text-muted">{preset.sub}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted">{t.duelLeft}</span>
          <CompanySelect id="duel-left" value={leftId} companies={companies} data={data} onChange={(id) => patchShare({ duelLeft: id })} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-muted">{t.duelRight}</span>
          <CompanySelect id="duel-right" value={rightId} companies={companies} data={data} onChange={(id) => patchShare({ duelRight: id })} />
        </label>
      </div>

      {verdictText ? (
        <div className="arena-verdict">
          <p className="kicker">{t.duelVerdictKicker}</p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-paper md:text-[15px]">{verdictText}</p>
        </div>
      ) : null}

      <div className="arena-board">
        <div className="duel-grid" role="table" aria-label={t.duelTitle}>
          <div className="duel-head" role="row">
            <span role="columnheader" className="duel-label" />
            <span role="columnheader" className="num">
              <span style={{ color: leftColor }}>{companyLabel(left, locale)}</span>
              <span className="ml-1 font-mono text-xs text-faint">{left.ticker}</span>
              <span className="mt-0.5 flex items-center justify-end gap-2 font-mono text-[10px] font-normal text-faint">
                <span>{segmentLabel(data.segments.find((s) => s.id === left.segment) ?? data.segments[0], locale)}</span>
                {onInspect ? (
                  <button
                    type="button"
                    className="font-medium text-copper underline decoration-copper/40 hover:text-paper"
                    onClick={() => onInspect(left.id)}
                  >
                    {t.duelInspect}
                  </button>
                ) : null}
              </span>
            </span>
            <span role="columnheader" className="num">
              <span style={{ color: rightColor }}>{companyLabel(right, locale)}</span>
              <span className="ml-1 font-mono text-xs text-faint">{right.ticker}</span>
              <span className="mt-0.5 flex items-center justify-end gap-2 font-mono text-[10px] font-normal text-faint">
                <span>{segmentLabel(data.segments.find((s) => s.id === right.segment) ?? data.segments[0], locale)}</span>
                {onInspect ? (
                  <button
                    type="button"
                    className="font-medium text-copper underline decoration-copper/40 hover:text-paper"
                    onClick={() => onInspect(right.id)}
                  >
                    {t.duelInspect}
                  </button>
                ) : null}
              </span>
            </span>
          </div>
          {rows.map((row) => (
            <div key={row.key} className="duel-row" role="row">
              <span className="duel-label text-muted" role="rowheader">
                {row.label}
              </span>
              <span className="num font-mono text-paper" role="cell">
                {row.left}
              </span>
              <span className="num font-mono text-paper" role="cell">
                {row.right}
              </span>
              <DuelBar left={row.leftNum} right={row.rightNum} leftColor={leftColor} rightColor={rightColor} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function DuelBar({
  left,
  right,
  leftColor,
  rightColor,
}: {
  left: number | null
  right: number | null
  leftColor: string
  rightColor: string
}) {
  if (left === null && right === null) return null
  const max = Math.max(Math.abs(left ?? 0), Math.abs(right ?? 0), 1e-9)
  const leftPct = left === null ? 0 : (Math.abs(left) / max) * 50
  const rightPct = right === null ? 0 : (Math.abs(right) / max) * 50
  return (
    <span className="duel-track" aria-hidden="true">
      <span className="delta-mid" />
      {leftPct > 0 ? (
        <span className="duel-fill" style={{ right: "50%", width: `${leftPct}%`, background: leftColor }} />
      ) : null}
      {rightPct > 0 ? (
        <span className="duel-fill" style={{ left: "50%", width: `${rightPct}%`, background: rightColor }} />
      ) : null}
    </span>
  )
}
