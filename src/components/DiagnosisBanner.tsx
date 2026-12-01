import { useLocale, useT } from "../i18n/use-t.ts"
import { fill } from "../i18n/messages.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import type { ViewMode } from "../lib/cycle-analytics.ts"
import { computeDiagnosis } from "../lib/diagnosis.ts"
import { companyLabel, segmentLabel } from "../lib/labels.ts"
import type { ChainFile } from "../lib/types.ts"

/**
 * First-screen mechanical readout. Four lines, every one of them computed by
 * src/lib/diagnosis.ts straight from the panel. The banner never interprets:
 * no cycle-phase verdicts, no forecasts, and it never touches the sealed judgments.
 */
export function DiagnosisBanner({ data, view }: { data: ChainFile; view: ViewMode }) {
  const { locale } = useLocale()
  const t = useT()
  const diagnosis = computeDiagnosis(data, view)

  const lines: Array<{ key: string; text: string }> = []

  if (diagnosis.poolLeader) {
    const leader = diagnosis.poolLeader
    const segment = data.segments.find((item) => item.id === leader.segment)
    const dir =
      Math.abs(leader.deltaPp) < 0.05 ? t.diagFlat : leader.deltaPp > 0 ? t.diagUp : t.diagDown
    lines.push({
      key: "pool",
      text: fill(t.diagPoolLine, {
        yearNow: String(leader.yearNow),
        yearThen: String(leader.yearThen),
        shareNow: `${(leader.shareNow * 100).toFixed(1)}%`,
        segment: segment ? segmentLabel(segment, locale) : leader.segment,
        dir,
        delta: Math.abs(leader.deltaPp).toFixed(1),
        count: String(leader.companyCount),
      }),
    })
  }

  if (diagnosis.quadrantTotal > 0) {
    lines.push({
      key: "quad",
      text: fill(t.diagQuadLine, {
        expansion: String(diagnosis.quadrants.expansion),
        recovery: String(diagnosis.quadrants.recovery),
        overhang: String(diagnosis.quadrants.overhang),
        clearing: String(diagnosis.quadrants.clearing),
        total: String(diagnosis.quadrantTotal),
      }),
    })
  }

  if (diagnosis.bridge) {
    lines.push({
      key: "bridge",
      text: fill(t.diagBridgeLine, {
        year: String(diagnosis.bridge.axisYear),
        ratio: diagnosis.bridge.ratio.toFixed(2),
      }),
    })
  }

  if (diagnosis.maxSpread) {
    lines.push({
      key: "spread",
      text: fill(t.diagSpreadLine, {
        company: companyLabel(diagnosis.maxSpread.company, locale),
        spread: `${diagnosis.maxSpread.spreadPp >= 0 ? "+" : ""}${diagnosis.maxSpread.spreadPp.toFixed(1)}`,
        label: diagnosis.maxSpread.fiscalLabel,
      }),
    })
  }

  if (lines.length === 0) return null

  return (
    <section className="diag-banner" aria-labelledby="diag-banner-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="diag-banner-heading" className="diag-title">
          {t.diagTitle}
        </h2>
        <span className="diag-mech font-mono">{t.diagMech}</span>
      </div>
      <p className="diag-lede">{t.diagLede}</p>
      <ul className="diag-lines">
        {lines.map((line, index) => (
          <li key={line.key}>
            <span className="diag-num font-mono">{index + 1}</span>
            <span>{line.text}</span>
          </li>
        ))}
      </ul>
      {diagnosis.poolLeader ? (
        <p className="mt-2 flex items-center gap-2 font-mono text-[11px] text-faint">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ background: SEGMENT_COLOR[diagnosis.poolLeader.segment] }}
          />
          {t.diagPoolBasis}
        </p>
      ) : null}
    </section>
  )
}
