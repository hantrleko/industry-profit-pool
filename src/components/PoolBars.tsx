import { type CSSProperties } from "react"
import { useLocale, useT } from "../i18n/use-t.ts"
import { segmentRows, sumPool, type PoolRow } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { segmentsForView, type ViewMode } from "../lib/cycle-analytics.ts"
import { cn, formatUsdMillion } from "../lib/format.ts"
import { companyLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
import type { SegmentId } from "../lib/types.ts"
import { useShare } from "../lib/use-share.ts"
import { MethodNote } from "./Fold.tsx"
import { ShareBar } from "./Viz.tsx"

export function PoolBars({ rows, highlight, view }: { rows: PoolRow[]; highlight: SegmentId; view: ViewMode }) {
  const log = useShare().log
  const { locale } = useLocale()
  const t = useT()
  const ORDER = segmentsForView(view)
  const layerName = (id: SegmentId) =>
    id === "equipment"
      ? t.segEquipment
      : id === "materials"
        ? t.segMaterials
        : id === "devices"
          ? t.segDevices
          : id === "design"
            ? t.segDesign
            : t.segSystems
  const positives = rows.map((row) => row.usd?.usdMillion ?? 0).filter((value) => value > 0)
  const max = Math.max(...positives, 1)
  const min = Math.min(...positives, max)
  const layerGross = ORDER.map((id) => sumPool(segmentRows(rows, id), "grossProfit").usdMillion ?? 0)
  const grossMax = Math.max(...layerGross, 1)

  const widthOf = (usd: number) => {
    if (!log) return (usd / max) * 100
    if (min === max) return 100
    return ((Math.log10(usd) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * 100
  }

  return (
    <section className="panel space-y-4 p-4 md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="section-title">{t.poolTitle}</h2>
          <p className="section-lede">{t.poolLede}</p>
        </div>
        <button
          type="button"
          className={cn("btn press shrink-0", log && "btn-on")}
          onClick={() => patchShare({ log: !log })}
          aria-pressed={log}
        >
          {log ? t.poolLogOn : t.poolLogOff}
        </button>
      </div>
      <ul className="meter-list">
        {ORDER.map((id, index) => {
          const gross = layerGross[index] ?? 0
          const name = layerName(id)
          return (
            <li key={id} className="meter-row">
              <span className="meter-name" style={{ color: SEGMENT_COLOR[id] }}>
                {name}
              </span>
              <span className="meter-fig font-mono">{gross > 0 ? formatUsdMillion(gross, locale) : "—"}</span>
              <ShareBar
                pct={gross > 0 ? (gross / grossMax) * 100 : 0}
                color={SEGMENT_COLOR[id]}
                label={`${name} ${gross > 0 ? formatUsdMillion(gross, locale) : "—"}`}
              />
            </li>
          )
        })}
      </ul>
      <MethodNote id="scale" title={t.foldScale} conclusion={t.concludeScale}>
        <p>{t.poolApart}</p>
        <p>{t.poolLinearNote}</p>
      </MethodNote>
      <p className="text-xs text-faint md:hidden">{t.chartScrollHint}</p>
      <div className="chart-scroll">
      <div className="min-w-[32rem] space-y-5 md:min-w-0">
        {ORDER.map((id) => {
          const group = segmentRows(rows, id)
          const gross = sumPool(group, "grossProfit")
          const operating = sumPool(group, "operatingProfit")
          return (
            <div
              key={id}
              className={cn("layer-block", highlight === id && "layer-block-on")}
              style={{ "--seg": SEGMENT_COLOR[id] } as CSSProperties}
            >
              <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <span className="font-medium" style={{ color: SEGMENT_COLOR[id] }}>
                  {layerName(id)}
                </span>
                <span className="text-muted">
                  {t.grossTotal} {gross.usdMillion === null ? "—" : formatUsdMillion(gross.usdMillion, locale)}
                  {gross.rows.length === 0 ? t.noGrossSample : ""}
                </span>
                <span className="text-muted">
                  {t.opTotal} {operating.usdMillion === null ? "—" : formatUsdMillion(operating.usdMillion, locale)}
                  {operating.rows.length === 0 ? t.noOpSample : ""}
                </span>
              </div>
              {group.length === 0 ? (
                <p role="status" className="empty-inline text-sm text-muted">
                  {t.emptySegment}
                </p>
              ) : (
              <ul className="space-y-2">
                {group.map((row) => {
                  const usd = row.usd?.usdMillion
                  return (
                    <li key={row.company.id} className="grid grid-cols-1 items-center gap-1 text-sm sm:grid-cols-[12rem_1fr] sm:gap-3">
                      <span>
                        {companyLabel(row.company, locale)}
                        <span className="mt-0.5 block font-mono text-[11px] text-faint">
                          {row.point.fiscalLabel}
                          {row.metricId === "operatingProfit" ? ` · ${t.operatingProfit}` : ` · ${t.grossProfit}`}
                        </span>
                        <span className="mt-0.5 block font-mono text-xs text-muted">
                          {usd === undefined || usd === null ? t.noDollarBridge : usd < 0 ? t.loss : formatUsdMillion(usd, locale)}
                          {row.usd && row.usd.fxKind === "derived" ? ` · ${t.fxDerived}` : ""}
                          {row.usd && row.usd.fxKind === "proxy" ? ` · ${t.fxProxy}` : ""}
                        </span>
                      </span>
                      <span className="bar-track">
                        {usd && usd > 0 ? (
                          <span
                            className="bar-fill"
                            style={{
                              width: `${Math.max(widthOf(usd), 1.5)}%`,
                              background:
                                row.metricId === "grossProfit"
                                  ? SEGMENT_COLOR[id]
                                  : `repeating-linear-gradient(135deg, ${SEGMENT_COLOR[id]} 0 6px, transparent 6px 9px)`,
                            }}
                          />
                        ) : null}
                      </span>
                    </li>
                  )
                })}
              </ul>
              )}
            </div>
          )
        })}
      </div>
      </div>
    </section>
  )
}
