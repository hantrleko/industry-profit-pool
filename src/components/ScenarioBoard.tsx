import { useState } from "react"
import { Link } from "react-router-dom"
import { useLocale, useT } from "../i18n/use-t.ts"
import { poolRow } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { formatIndex, formatPct, formatUsdMillion } from "../lib/format.ts"
import { companyLabel, segmentKicker, segmentLabel } from "../lib/labels.ts"
import { profitIndex, shockValueText, shockedUsd } from "../lib/scenario.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"
import { Callout } from "./States.tsx"

const ORDER: SegmentId[] = ["materials", "devices", "systems"]

export function ScenarioBoard({
  data,
  highlight,
  detail,
}: {
  data: ChainFile
  highlight?: SegmentId
  detail: boolean
}) {
  const { scenario } = data
  const [shock, setShock] = useState(0)
  const rows = data.companies.map(poolRow)
  const { locale } = useLocale()
  const t = useT()

  return (
    <section className="space-y-4" aria-labelledby="scenario-heading">
      <div>
        <h2 id="scenario-heading" className="font-serif text-2xl">
          {t.scenarioTitle}
        </h2>
        <p className="text-sm text-muted">{t.scenarioLede}</p>
      </div>
      <Callout title={t.scenarioCallout}>
        <p>{scenario.disclaimer}</p>
      </Callout>
      <div className="rounded-lg border border-line bg-panel p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="demand-shock" className="text-sm text-muted">
            {t.demandShock}
          </label>
          <p className="font-mono text-2xl text-copper">{formatPct(shock / 100, locale)}</p>
        </div>
        <input
          id="demand-shock"
          type="range"
          min={scenario.shockMinPct}
          max={scenario.shockMaxPct}
          step={scenario.shockStepPct}
          value={shock}
          onChange={(event) => setShock(Number(event.target.value))}
          aria-valuemin={scenario.shockMinPct}
          aria-valuemax={scenario.shockMaxPct}
          aria-valuenow={shock}
          aria-valuetext={shockValueText(shock, formatPct(shock / 100, locale), locale)}
          aria-describedby="demand-shock-note"
          className="min-h-11"
        />
        <div className="mt-1 flex justify-between font-mono text-[11px] text-faint">
          <span>{formatPct(scenario.shockMinPct / 100, locale)}</span>
          <span>0%</span>
          <span>{formatPct(scenario.shockMaxPct / 100, locale)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p id="demand-shock-note" className="font-mono text-xs text-faint">
            {shock === 0 ? t.matchesObserved : t.scenarioTag}. {t.scenarioFormula}
          </p>
          <button type="button" className="inline-flex min-h-11 items-center rounded border border-line px-3 text-sm text-muted" onClick={() => setShock(0)}>
            {t.resetShock}
          </button>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {ORDER.map((id) => {
          const segment = data.segments.find((item) => item.id === id)
          const spec = scenario.segments[id]
          const index = profitIndex(spec.elasticity, shock)
          const active = highlight === id
          return (
            <article
              key={id}
              className="rounded-lg border bg-panel p-4"
              style={{ borderColor: active ? SEGMENT_COLOR[id] : "#35413a" }}
            >
              <p className="font-mono text-[11px] tracking-widest text-faint">{segment ? segmentKicker(segment, locale) : ""}</p>
              <h3 className="font-serif text-xl">{segment ? segmentLabel(segment, locale) : ""}</h3>
              <p className="mt-3 font-mono text-3xl" style={{ color: SEGMENT_COLOR[id] }}>
                {formatIndex(index, locale)}
              </p>
              <p className="text-xs text-muted">
                {locale === "en" ? "Profit index" : "利润指数"} · {locale === "en" ? "elasticity" : "弹性"} {spec.elasticity}
              </p>
              {shock === 0 ? <p className="mt-2 text-xs text-sage">{t.matchesObserved}</p> : <p className="mt-2 text-xs text-copper">{t.scenarioTag}</p>}
              {detail ? <p className="mt-3 text-sm text-muted">{spec.rationale}</p> : null}
            </article>
          )
        })}
      </div>
      {detail ? (
        <div className="chart-scroll rounded-lg border border-line">
          <p className="px-3 pt-2 text-xs text-faint md:hidden">{t.chartScrollHint}</p>
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-panel-2 text-xs text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">{t.colCompany}</th>
                <th className="px-3 py-2 font-medium">{t.observedBasisCol}</th>
                <th className="px-3 py-2 font-medium">{t.latestYear}</th>
                <th className="px-3 py-2 font-medium">{t.observedProfit}</th>
                <th className="px-3 py-2 font-medium">{t.scenarioProfit}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const elasticity = scenario.segments[row.company.segment].elasticity
                const shocked = row.usd ? shockedUsd(row.usd.usdMillion, elasticity, shock) : null
                return (
                  <tr key={row.company.id} className="border-t border-line">
                    <td className="px-3 py-2">
                      {companyLabel(row.company, locale)}
                      <span className="ml-2 font-mono text-xs text-faint">{row.company.ticker}</span>
                    </td>
                    <td className="px-3 py-2 text-muted">{row.metricId === "grossProfit" ? t.grossProfit : t.operatingProfit}</td>
                    <td className="px-3 py-2 font-mono text-xs">{row.point.fiscalLabel}</td>
                    <td className="px-3 py-2 font-mono">{row.usd ? formatUsdMillion(row.usd.usdMillion, locale) : "—"}</td>
                    <td className="px-3 py-2 font-mono text-copper">
                      {shocked === null ? "—" : formatUsdMillion(shocked, locale)}
                      <span className="ml-2 text-[11px] text-faint">{shock === 0 ? t.sameAsObserved : t.scenarioTag}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muted">
          {t.scenarioHintBefore}{" "}
          <Link to="/scenario" className="text-copper underline">
            {t.scenarioHintLink}
          </Link>{" "}
          {t.scenarioHintAfter}
        </p>
      )}
    </section>
  )
}
