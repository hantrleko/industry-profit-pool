import { useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { poolRow } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { cn, formatIndex, formatPct, formatUsdMillion } from "../lib/format.ts"
import { companyLabel, segmentKicker, segmentLabel } from "../lib/labels.ts"
import { htmlLang } from "../lib/locale.ts"
import { profitIndex, shockValueText, shockedUsd } from "../lib/scenario.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"
import { Callout, NextStep } from "./States.tsx"

const ORDER: SegmentId[] = ["materials", "devices", "systems"]

export function ScenarioBoard({
  data,
  highlight,
  detail,
  shock: shockProp,
  onShock,
  loadedName,
}: {
  data: ChainFile
  highlight?: SegmentId
  detail: boolean
  shock?: number
  onShock?: (shockPct: number) => void
  loadedName?: string | null
}) {
  const { scenario } = data
  const [shockState, setShockState] = useState(0)
  const shock = shockProp ?? shockState
  const setShock = (next: number) => {
    if (onShock) onShock(next)
    if (shockProp === undefined) setShockState(next)
  }
  const rows = data.companies.map(poolRow)
  const { locale } = useLocale()
  const t = useT()

  return (
    <section className="swap-in space-y-4" aria-labelledby="scenario-heading">
      <div>
        <h2 id="scenario-heading" className="section-title">
          {t.scenarioTitle}
        </h2>
        <p className="section-lede">{t.scenarioLede}</p>
        {detail ? <NextStep to="/judgments">{t.nextScenario}</NextStep> : null}
      </div>
      <Callout title={t.scenarioCallout}>
        <p>{scenario.disclaimer}</p>
      </Callout>
      <div className="panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="demand-shock" className="text-sm text-muted">
            {t.demandShock}
          </label>
          <p className="shock-readout">{formatPct(shock / 100, locale)}</p>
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
          <button type="button" className="btn press" onClick={() => setShock(0)}>
            {t.resetShock}
          </button>
        </div>
        {detail && loadedName ? (
          <p className="teaching-chip mt-3" role="note">
            <span className="block" lang="zh-CN">
              {messages.zh.packBadge}
            </span>
            <span className="block" lang="en">
              {messages.en.packBadge}
            </span>
            <span className="block text-paper" lang={htmlLang(locale)}>
              {loadedName}
            </span>
          </p>
        ) : null}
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
              className={cn("panel p-4", active && "chain-card-on")}
              style={{ "--seg": SEGMENT_COLOR[id] } as CSSProperties}
            >
              <p className="font-mono text-[11px] tracking-widest text-faint">{segment ? segmentKicker(segment, locale) : ""}</p>
              <h3 className="card-title">{segment ? segmentLabel(segment, locale) : ""}</h3>
              <p className="index-figure" style={{ color: SEGMENT_COLOR[id] }}>
                {formatIndex(index, locale)}
              </p>
              <p className="mt-2 text-xs text-muted">
                {locale === "en" ? "Profit index" : "利润指数"} · {locale === "en" ? "elasticity" : "弹性"} {spec.elasticity}
              </p>
              <p className={cn("mt-2 min-h-5 text-xs", shock === 0 ? "text-sage" : "text-copper")}>
                {shock === 0 ? t.matchesObserved : t.scenarioTag}
              </p>
              {detail ? <p className="mt-3 text-sm text-muted">{spec.rationale}</p> : null}
            </article>
          )
        })}
      </div>
      {detail ? (
        <div className="table-frame chart-scroll">
          <p className="px-3 pt-2 text-xs text-faint md:hidden">{t.chartScrollHint}</p>
          <table className="data-table min-w-[720px]">
            <thead>
              <tr>
                <th>{t.colCompany}</th>
                <th>{t.observedBasisCol}</th>
                <th>{t.latestYear}</th>
                <th className="num">{t.observedProfit}</th>
                <th className="num">{t.scenarioProfit}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const elasticity = scenario.segments[row.company.segment].elasticity
                const shocked = row.usd ? shockedUsd(row.usd.usdMillion, elasticity, shock) : null
                return (
                  <tr key={row.company.id}>
                    <td>
                      {companyLabel(row.company, locale)}
                      <span className="ml-2 font-mono text-xs text-faint">{row.company.ticker}</span>
                    </td>
                    <td className="text-muted">{row.metricId === "grossProfit" ? t.grossProfit : t.operatingProfit}</td>
                    <td className="font-mono text-xs">{row.point.fiscalLabel}</td>
                    <td className="num font-mono">{row.usd ? formatUsdMillion(row.usd.usdMillion, locale) : "—"}</td>
                    <td className="num font-mono text-copper">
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
