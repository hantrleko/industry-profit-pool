import type { CSSProperties } from "react"
import { useLocale, useT } from "../i18n/use-t.ts"
import { fill } from "../i18n/messages.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { profitCoverageSeries, type ViewMode } from "../lib/cycle-analytics.ts"
import { computeDiagnosis } from "../lib/diagnosis.ts"
import { companyLabel, segmentLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
import type { ChainFile } from "../lib/types.ts"

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
}

export function DiagnosisBanner({ data, view }: { data: ChainFile; view: ViewMode }) {
  const { locale } = useLocale()
  const t = useT()
  const diagnosis = computeDiagnosis(data, view)

  const leftCo =
    view === "five"
      ? data.companies.find((company) => company.id === "nvda")
      : data.companies.find((company) => company.id === "apple")
  const rightCo =
    view === "five"
      ? data.companies.find((company) => company.id === "tsmc")
      : data.companies.find((company) => company.id === "hon-hai")
  const leftCov = leftCo ? (profitCoverageSeries(leftCo).at(-1)?.value ?? null) : null
  const rightCov = rightCo ? (profitCoverageSeries(rightCo).at(-1)?.value ?? null) : null
  const mult = leftCov !== null && rightCov !== null && rightCov > 0 ? leftCov / rightCov : null

  const leader = diagnosis.poolLeader
  const leaderSeg = leader ? data.segments.find((item) => item.id === leader.segment) : null
  const leaderDir =
    leader && Math.abs(leader.deltaPp) < 0.05
      ? t.diagFlat
      : leader && leader.deltaPp > 0
        ? t.diagUp
        : t.diagDown

  const spread = diagnosis.maxSpread
  const ratio = diagnosis.bridge?.ratio ?? null

  return (
    <section aria-labelledby="diag-banner-heading" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p id="diag-banner-heading" className="kicker">
          {t.findingKicker}
        </p>
        <span className="font-mono text-[11px] text-faint">{t.diagMech}</span>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {leader ? (
          <button
            type="button"
            className="finding-card press"
            style={{ "--accent": SEGMENT_COLOR[leader.segment] } as CSSProperties}
            onClick={() => {
              patchShare({ segment: leader.segment })
              scrollToId("segment-panel")
            }}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: SEGMENT_COLOR[leader.segment] }} />
                {t.finding1Tag}
              </span>
              <p className="finding-stat">
                {fill(t.finding1Title, {
                  segment: leaderSeg ? segmentLabel(leaderSeg, locale) : leader.segment,
                  share: `${(leader.shareNow * 100).toFixed(1)}%`,
                })}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {fill(t.finding1Body, {
                  yearThen: String(leader.yearThen),
                  dir: leaderDir,
                  delta: Math.abs(leader.deltaPp).toFixed(1),
                  count: String(leader.companyCount),
                })}
              </p>
            </div>
            <span className="finding-action">{t.finding1Action}</span>
          </button>
        ) : null}

        {leftCo && rightCo && leftCov !== null && rightCov !== null && mult !== null ? (
          <button
            type="button"
            className="finding-card press"
            style={{ "--accent": SEGMENT_COLOR[leftCo.segment] } as CSSProperties}
            onClick={() => {
              patchShare({ duelLeft: leftCo.id, duelRight: rightCo.id })
              scrollToId("duel-section")
            }}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: SEGMENT_COLOR[leftCo.segment] }} />
                {t.finding2Tag}
              </span>
              <p className="finding-stat">
                {fill(t.finding2Title, {
                  left: companyLabel(leftCo, locale),
                  leftCov: leftCov.toFixed(1),
                  right: companyLabel(rightCo, locale),
                  rightCov: rightCov.toFixed(2),
                })}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {fill(t.finding2Body, {
                  mult: mult.toFixed(0),
                  ratio: ratio !== null ? ratio.toFixed(2) : "—",
                })}
              </p>
            </div>
            <span className="finding-action">{t.finding2Action}</span>
          </button>
        ) : null}

        {spread ? (
          <button
            type="button"
            className="finding-card press"
            style={{ "--accent": SEGMENT_COLOR[spread.company.segment] } as CSSProperties}
            onClick={() => scrollToId("cycle-coupling-section")}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-muted">
                <span className="h-2 w-2 rounded-full" style={{ background: SEGMENT_COLOR[spread.company.segment] }} />
                {t.finding3Tag}
              </span>
              <p className="finding-stat">
                {fill(t.finding3Title, {
                  company: companyLabel(spread.company, locale),
                  spread: `${spread.spreadPp >= 0 ? "+" : ""}${spread.spreadPp.toFixed(1)}`,
                })}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {fill(t.finding3Body, {
                  total: String(diagnosis.quadrantTotal),
                  expansion: String(diagnosis.quadrants.expansion),
                  clearing: String(diagnosis.quadrants.clearing),
                })}
              </p>
            </div>
            <span className="finding-action">{t.finding3Action}</span>
          </button>
        ) : null}
      </div>
    </section>
  )
}
