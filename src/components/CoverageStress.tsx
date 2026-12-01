import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { coverageUnderScenario, deskSlot } from "../lib/application.ts"
import { cn, formatUsdMillion } from "../lib/format.ts"
import { useShare } from "../lib/use-share.ts"
import type { ChainFile } from "../lib/types.ts"

function Bar({ coverage }: { coverage: number }) {
  const pct = Math.max(0, Math.min(100, (coverage / 2) * 100))
  const half = 50
  const stressed = coverage < 1
  return (
    <span className="bar-track viz-track" aria-hidden="true">
      <span className="delta-mid" style={{ left: `${half}%` }} />
      <span
        className="bar-fill"
        style={{
          width: `${Math.max(pct, 1.5)}%`,
          background: stressed ? "var(--color-clay)" : "var(--color-sage)",
        }}
      />
    </span>
  )
}

export function CoverageStress({ data, shock }: { data: ChainFile; shock: number }) {
  const { locale } = useLocale()
  const t = useT()
  const share = useShare()
  const overrides = share.elasticity
  const scenario = coverageUnderScenario(data, shock, deskSlot(share.pack), overrides)
  const observed = coverageUnderScenario(data, 0, "slider", {})
  const coverage = scenario.grossCoverage
  const base = observed.grossCoverage

  return (
    <section className="panel space-y-3 p-4 md:p-5" aria-labelledby="coverage-stress-heading">
      <div>
        <h2 id="coverage-stress-heading" className="section-title">
          {t.coverageTitle}
        </h2>
        <p className="section-lede">{t.coverageLede}</p>
      </div>
      {coverage === null ? (
        <p role="status" className="empty-inline text-sm text-muted">
          {t.quadEmpty}
        </p>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <p>
              <span className="text-sm text-muted">{t.coverageObserved} </span>
              <span className="font-mono text-xl text-paper">{base === null ? "—" : `${base.toFixed(2)}×`}</span>
            </p>
            <p>
              <span className="text-sm text-muted">{t.coverageScenario} </span>
              <span className={cn("font-mono text-xl", coverage < 1 ? "text-clay" : "text-copper")}>{`${coverage.toFixed(2)}×`}</span>
            </p>
            {scenario.capexUsdMillion !== null ? (
              <p className="font-mono text-[11px] text-faint">capex {formatUsdMillion(scenario.capexUsdMillion, locale)}</p>
            ) : null}
            <p className="font-mono text-[11px] text-faint">{fill(t.coverageSample, { count: String(scenario.companyCount) })}</p>
          </div>
          <Bar coverage={coverage} />
        </div>
      )}
    </section>
  )
}
