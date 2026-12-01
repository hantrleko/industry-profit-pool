import { useLocale, useT } from "../i18n/use-t.ts"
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

export function CompanyDuel({ data }: { data: ChainFile }) {
  const { locale } = useLocale()
  const t = useT()
  const share = useShare()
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
      left: lm.margin === null ? "—" : formatPct(lm.margin / 100, locale),
      right: rm.margin === null ? "—" : formatPct(rm.margin / 100, locale),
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

  const leftColor = SEGMENT_COLOR[left.segment]
  const rightColor = SEGMENT_COLOR[right.segment]

  return (
    <section className="panel space-y-4 p-4 md:p-5" aria-labelledby="duel-heading">
      <div>
        <h2 id="duel-heading" className="section-title">
          {t.duelTitle}
        </h2>
        <p className="section-lede">{t.duelLede}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm text-muted">{t.duelLeft}</span>
          <CompanySelect id="duel-left" value={leftId} companies={companies} data={data} onChange={(id) => patchShare({ duelLeft: id })} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm text-muted">{t.duelRight}</span>
          <CompanySelect id="duel-right" value={rightId} companies={companies} data={data} onChange={(id) => patchShare({ duelRight: id })} />
        </label>
      </div>
      <div className="duel-grid" role="table" aria-label={t.duelTitle}>
        <div className="duel-head" role="row">
          <span role="columnheader" className="duel-label" />
          <span role="columnheader" className="num">
            <span style={{ color: leftColor }}>{companyLabel(left, locale)}</span>
            <span className="ml-1 font-mono text-xs text-faint">{left.ticker}</span>
            <span className="block font-mono text-[10px] font-normal text-faint">
              {segmentLabel(data.segments.find((s) => s.id === left.segment) ?? data.segments[0], locale)}
            </span>
          </span>
          <span role="columnheader" className="num">
            <span style={{ color: rightColor }}>{companyLabel(right, locale)}</span>
            <span className="ml-1 font-mono text-xs text-faint">{right.ticker}</span>
            <span className="block font-mono text-[10px] font-normal text-faint">
              {segmentLabel(data.segments.find((s) => s.id === right.segment) ?? data.segments[0], locale)}
            </span>
          </span>
        </div>
        {rows.map((row) => (
          <div key={row.key} className="duel-row" role="row">
            <span className="duel-label text-muted" role="rowheader">
              {row.label}
            </span>
            <span className="num font-mono" role="cell">
              {row.left}
            </span>
            <span className="num font-mono" role="cell">
              {row.right}
            </span>
            <DuelBar left={row.leftNum} right={row.rightNum} leftColor={leftColor} rightColor={rightColor} />
          </div>
        ))}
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
