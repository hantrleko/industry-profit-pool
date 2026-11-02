import { useState } from "react"
import { AnnualChart } from "../components/AnnualChart.tsx"
import { Callout, Gate, KindBadge } from "../components/States.tsx"
import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { axisScale, formatValue } from "../lib/format.ts"
import { gapText, indexSeries, plotMetric, sameUnit, type PlotSeries } from "../lib/analytics.ts"
import { companyLabel } from "../lib/labels.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"

const METRICS = ["revenue", "grossMargin", "inventory", "capex", "capacity", "orders"] as const

export function TimelinePage() {
  return <Gate>{(data) => <TimelineDesk data={data} />}</Gate>
}

function TimelineDesk({ data }: { data: ChainFile }) {
  const [segment, setSegment] = useState<SegmentId | "all">("devices")
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("grossMargin")
  const [align, setAlign] = useState<"calendar" | "fiscal">("calendar")
  const [scale, setScale] = useState<"index" | "level">("index")
  const [outputProxy, setOutputProxy] = useState(false)
  const [picked, setPicked] = useState<string[] | null>(null)
  const { locale } = useLocale()
  const t = useT()

  const metricLabel: Record<(typeof METRICS)[number], string> = {
    revenue: t.metricRevenue,
    grossMargin: t.metricMargin,
    inventory: t.metricInventory,
    capex: t.metricCapex,
    capacity: t.metricCapacity,
    orders: t.metricOrders,
  }
  const segmentLabelText = (id: SegmentId | "all") =>
    id === "materials" ? t.segMaterials : id === "devices" ? t.segDevices : id === "systems" ? t.segSystems : t.segAll

  const pool = segment === "all" ? data.companies : data.companies.filter((company) => company.segment === segment)
  const selectedIds = picked ?? pool.map((company) => company.id)
  const selected = pool.filter((company) => selectedIds.includes(company.id))

  const plottedMetric = metric === "capacity" && outputProxy ? "waferShipments" : metric
  const blank = metric === "orders" || (metric === "capacity" && !outputProxy)
  const rawSeries = blank || selected.length === 0 ? [] : plotMetric(selected, plottedMetric, align)
  const levelUnit = sameUnit(rawSeries)
  const canUseLevel = Boolean(levelUnit) && metric !== "grossMargin" && metric !== "orders" && metric !== "capacity"
  const useIndex =
    !blank &&
    plottedMetric !== "grossMargin" &&
    plottedMetric !== "waferShipments" &&
    (scale === "index" || !levelUnit)
  const indexed = useIndex ? rawSeries.map(indexSeries) : rawSeries
  const dropped = useIndex
    ? rawSeries.filter((series, index) => series.points.length > 0 && (indexed[index]?.points.length ?? 0) === 0)
    : []
  const series: PlotSeries[] = indexed
  const axisValues = series.flatMap((item) => item.points.map((point) => point.y))
  const unit = series.find((item) => item.unit)?.unit ?? ""
  const axis = axisScale(unit, axisValues, locale)
  const yFormat = (value: number) => axis.format(value)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl">{t.timelineTitle}</h2>
        <p className="text-sm text-muted">{data.meta.alignment}</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.metricRevenue}>
        {METRICS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={metric === id}
            className={`rounded-full border px-3 py-1.5 text-sm ${metric === id ? "border-copper text-paper" : "border-line text-muted"}`}
            onClick={() => {
              setMetric(id)
              setScale(id === "grossMargin" ? "level" : "index")
            }}
          >
            {metricLabel[id]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(["materials", "devices", "systems", "all"] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={segment === id}
            className={`rounded-full border px-3 py-1.5 text-sm ${segment === id ? "border-copper text-paper" : "border-line text-muted"}`}
            onClick={() => {
              setSegment(id)
              setPicked(null)
            }}
          >
            {segmentLabelText(id)}
          </button>
        ))}
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">{t.legendCompanies}</legend>
        {pool.map((company) => {
          const on = selectedIds.includes(company.id)
          return (
            <label
              key={company.id}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${on ? "border-line bg-panel text-paper" : "border-line text-faint"}`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() => {
                  const current = new Set(selectedIds)
                  if (current.has(company.id)) current.delete(company.id)
                  else current.add(company.id)
                  setPicked([...current])
                }}
              />
              {companyLabel(company, locale)}
            </label>
          )
        })}
      </fieldset>
      <div className="flex flex-wrap gap-2 text-sm">
        <button
          type="button"
          aria-pressed={align === "calendar"}
          className={`rounded border px-3 py-1.5 ${align === "calendar" ? "border-copper text-paper" : "border-line text-muted"}`}
          onClick={() => setAlign("calendar")}
        >
          {t.alignCalendar}
        </button>
        <button
          type="button"
          aria-pressed={align === "fiscal"}
          className={`rounded border px-3 py-1.5 ${align === "fiscal" ? "border-copper text-paper" : "border-line text-muted"}`}
          onClick={() => setAlign("fiscal")}
        >
          {t.alignFiscal}
        </button>
        {canUseLevel ? (
          <button
            type="button"
            className="rounded border border-line px-3 py-1.5 text-muted"
            onClick={() => setScale((value) => (value === "index" ? "level" : "index"))}
          >
            {useIndex ? t.scaleIndex : t.scaleLevel}
          </button>
        ) : null}
      </div>
      {align === "fiscal" ? (
        <Callout title={t.fiscalWarningTitle}>
          <p>{t.fiscalWarningBody}</p>
        </Callout>
      ) : null}
      {!blank && !canUseLevel && metric !== "grossMargin" && metric !== "capacity" ? (
        <Callout title={t.scaleIndex}>
          <p>{t.mixedCurrency}</p>
        </Callout>
      ) : null}
      {metric === "capacity" ? (
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" checked={outputProxy} onChange={(event) => setOutputProxy(event.target.checked)} />
          <span>{t.outputProxy}</span>
        </label>
      ) : null}
      {selected.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-panel px-4 py-6 text-sm text-muted">{t.noCompanies}</p>
      ) : blank ? (
        <EmptyLane
          title={metric === "orders" ? t.emptyOrdersTitle : t.emptyCapacityTitle}
          body={metric === "orders" ? t.emptyOrdersBody : t.emptyCapacityBody}
          companies={selected}
          metricId={metric}
          onCapex={metric === "capacity" ? () => setMetric("capex") : undefined}
        />
      ) : (
        <>
          {metric === "capacity" && outputProxy ? <p className="text-sm text-copper">{t.proxyBanner}</p> : null}
          {dropped.length > 0 ? (
            <p className="text-sm text-clay">
              {fill(t.droppedIndex, { names: dropped.map((item) => companyLabel(item.company, locale)).join(locale === "en" ? ", " : "、") })}
            </p>
          ) : null}
          {series.every((item) => item.points.length === 0) ? (
            <p className="text-sm text-muted">{t.noPoints}</p>
          ) : (
            <div className="rounded-lg border border-line bg-panel p-3">
              <AnnualChart series={series} yFormat={yFormat} unitCaption={axis.caption} />
            </div>
          )}
          <p className="text-xs text-faint">{t.chartNote}</p>
          <SeriesTable series={rawSeries} />
          <ul className="space-y-1 text-sm text-muted">
            {selected
              .filter((company) => gapText(company, plottedMetric))
              .map((company) => (
                <li key={company.id}>
                  {companyLabel(company, locale)}: {gapText(company, plottedMetric)}
                </li>
              ))}
          </ul>
        </>
      )}
    </div>
  )
}

function EmptyLane({
  title,
  body,
  companies,
  metricId,
  onCapex,
}: {
  title: string
  body: string
  companies: ChainFile["companies"]
  metricId: string
  onCapex?: () => void
}) {
  const { locale } = useLocale()
  const t = useT()
  return (
    <section className="rounded-lg border border-dashed border-line bg-panel px-4 py-6">
      <h3 className="font-serif text-xl">{title}</h3>
      <p className="mt-2 max-w-2xl text-sm text-muted">{body}</p>
      {onCapex ? (
        <button type="button" onClick={onCapex} className="mt-3 rounded border border-line px-3 py-1.5 text-sm text-paper">
          {t.showCapex}
        </button>
      ) : null}
      <ul className="mt-4 space-y-2 text-sm">
        {companies.map((company) => (
          <li key={company.id}>
            <span className="text-paper">{companyLabel(company, locale)}</span>
            <span className="ml-2 text-muted">{gapText(company, metricId)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function SeriesTable({ series }: { series: PlotSeries[] }) {
  const { locale } = useLocale()
  const t = useT()
  const rows = series.flatMap((item) =>
    item.points.map((point) => ({
      company: companyLabel(item.company, locale),
      unit: item.unit,
      point,
    })),
  )
  if (rows.length === 0) {
    return <p className="text-sm text-muted">{t.noPoints}</p>
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <p className="px-3 pt-2 text-xs text-faint">{t.scrollHint}</p>
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-panel-2 text-xs text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">{t.colCompany}</th>
            <th className="px-3 py-2 font-medium">{t.colFiscal}</th>
            <th className="px-3 py-2 font-medium">{t.colPeriod}</th>
            <th className="px-3 py-2 font-medium">{t.colValue}</th>
            <th className="px-3 py-2 font-medium">{t.colKind}</th>
            <th className="px-3 py-2 font-medium">{t.colSource}</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .sort((a, b) => a.point.periodEnd.localeCompare(b.point.periodEnd) || a.company.localeCompare(b.company, locale === "en" ? "en" : "zh"))
            .map((row) => (
              <tr key={`${row.company}-${row.point.periodEnd}-${row.point.kind}`} className="border-t border-line align-top">
                <td className="px-3 py-2">{row.company}</td>
                <td className="px-3 py-2">{row.point.fiscalLabel}</td>
                <td className="px-3 py-2 font-mono text-xs">{row.point.periodEnd}</td>
                <td className="px-3 py-2 font-mono">{formatValue(row.point.y, row.unit, locale)}</td>
                <td className="px-3 py-2">
                  <KindBadge kind={row.point.kind} />
                </td>
                <td className="px-3 py-2 text-xs text-muted">
                  {row.point.source}
                  {row.point.note ? <span className="mt-1 block">{row.point.note}</span> : null}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}
