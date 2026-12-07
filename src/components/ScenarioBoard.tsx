import { useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { useShareHash } from "../lib/use-share.ts"
import { poolRow } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { cn, formatIndex, formatPct, formatUsdMillion } from "../lib/format.ts"
import { companyLabel, segmentKicker, segmentLabel } from "../lib/labels.ts"
import { htmlLang } from "../lib/locale.ts"
import { profitIndex, shockValueText, shockedUsd } from "../lib/scenario.ts"
import { deskSlot, effectiveElasticity } from "../lib/application.ts"
import { SEGMENT_ORDER } from "../lib/cycle-analytics.ts"
import { useShare } from "../lib/use-share.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"
import { Fold, MethodNote } from "./Fold.tsx"
import { IndexMeter, ShockMeter } from "./Viz.tsx"
import { NextStep } from "./States.tsx"

const ORDER: SegmentId[] = SEGMENT_ORDER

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
  const hash = useShareHash()
  const share = useShare()
  const elasticityOverrides = share.elasticity
  const elasticityOf = (id: SegmentId) => effectiveElasticity(data, id, deskSlot(share.pack), elasticityOverrides)

  return (
    <section className="swap-in space-y-4" aria-labelledby="scenario-heading">
      <div>
        <h2 id="scenario-heading" className="section-title">
          {t.scenarioTitle}
        </h2>
        <p className="section-lede">{t.scenarioLede}</p>
        {detail ? <NextStep to="/judgments">{t.nextScenario}</NextStep> : null}
      </div>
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
        <ShockMeter shockPct={shock} label={`${t.demandShock} ${formatPct(shock / 100, locale)}`} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] text-faint">{t.quickShockLabel}:</span>
            {[-20, -10, 0, 10, 20].map((val) => (
              <button
                key={val}
                type="button"
                className={cn(
                  "rounded-md border px-2 py-0.5 font-mono text-xs transition-colors",
                  shock === val
                    ? "border-copper bg-copper text-white"
                    : "border-line bg-bg text-muted hover:border-copper hover:text-paper",
                )}
                onClick={() => setShock(val)}
              >
                {val > 0 ? `+${val}%` : `${val}%`}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <p id="demand-shock-note" className="font-mono text-xs text-faint">
              {shock === 0 ? t.matchesObserved : t.scenarioTag}
            </p>
            <button type="button" className="btn press" onClick={() => setShock(0)}>
              {t.resetShock}
            </button>
          </div>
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
      <MethodNote id="scenario-notes" title={t.foldScenarioNotes} conclusion={t.concludeScenario}>
        <p className="text-paper">{t.scenarioCallout}</p>
        <p>{scenario.disclaimer}</p>
        <p className="font-mono text-xs">{t.scenarioFormula}</p>
      </MethodNote>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {ORDER.map((id) => {
          const segment = data.segments.find((item) => item.id === id)
          const elasticity = elasticityOf(id)
          const index = profitIndex(elasticity, shock)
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
              <div className="mt-3">
                <IndexMeter
                  index={index}
                  color={SEGMENT_COLOR[id]}
                  label={`${segment ? segmentLabel(segment, locale) : id} ${formatIndex(index, locale)}`}
                />
              </div>
              <p className="mt-2 text-xs text-muted">
                {t.elasticityLabel} {elasticity}
                {elasticityOverrides[id] !== undefined ? <span className="text-copper"> · {t.elasticityCustom}</span> : null}
              </p>
              <p className={cn("mt-2 min-h-5 text-xs", shock === 0 ? "text-sage" : "text-copper")}>
                {shock === 0 ? t.matchesObserved : t.scenarioTag}
              </p>
            </article>
          )
        })}
      </div>
      {detail ? (
        <MethodNote id="elastic" title={t.foldElasticities} conclusion={t.concludeElastic}>
          {ORDER.map((id) => {
            const spec = scenario.segments[id]
            const named = data.segments.find((item) => item.id === id)
            return (
              <p key={id}>
                <span className="text-paper">{named ? segmentLabel(named, locale) : id}. </span>
                {spec.rationale}
              </p>
            )
          })}
        </MethodNote>
      ) : null}
      {detail ? (
        <Fold id="scenario-rows" title={t.foldScenarioRows}>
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
                const elasticity = elasticityOf(row.company.segment)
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
        </Fold>
      ) : (
        <p className="text-sm text-muted">
          {t.scenarioHintBefore}{" "}
          <Link to={{ pathname: "/scenario", hash }} className="text-copper underline">
            {t.scenarioHintLink}
          </Link>{" "}
          {t.scenarioHintAfter}
        </p>
      )}
    </section>
  )
}
