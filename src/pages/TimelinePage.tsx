import { type KeyboardEvent } from "react"
import { AnnualChart } from "../components/AnnualChart.tsx"
import { MethodNote } from "../components/Fold.tsx"
import { ChainCue, Gate, KindBadge, NextStep } from "../components/States.tsx"
import { fill, messages } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { cn, axisScale, formatValue } from "../lib/format.ts"
import { gapText, indexSeries, plotMetric, sameUnit, type PlotSeries } from "../lib/analytics.ts"
import { companyLabel } from "../lib/labels.ts"
import { patchShare } from "../lib/share.ts"
import { nextTab } from "../lib/tabs.ts"
import { useShare } from "../lib/use-share.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"

const PRIMARY_METRICS = ["revenue", "grossMargin", "inventory", "capex"] as const
const BLANK_METRICS = ["capacity", "orders"] as const
const METRICS = [...PRIMARY_METRICS, ...BLANK_METRICS] as const
const LAYERS = ["equipment", "materials", "devices", "design", "systems", "all"] as const

export function TimelinePage() {
  return <Gate>{(data) => <TimelineDesk data={data} />}</Gate>
}

function TimelineDesk({ data }: { data: ChainFile }) {
  const share = useShare()
  const segment = share.layer
  const metric = share.metric
  const align = share.align
  const scale = share.scale
  const outputProxy = share.proxy
  const picked = share.companies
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
    id === "equipment"
      ? t.segEquipment
      : id === "materials"
        ? t.segMaterials
        : id === "devices"
          ? t.segDevices
          : id === "design"
            ? t.segDesign
            : id === "systems"
              ? t.segSystems
              : t.segAll

  const pool = segment === "all" ? data.companies : data.companies.filter((company) => company.segment === segment)
  const inLayer = picked === null ? null : pool.filter((company) => picked.includes(company.id)).map((company) => company.id)
  const selectedIds =
    inLayer === null || (inLayer.length === 0 && picked !== null && picked.length > 0)
      ? pool.map((company) => company.id)
      : inLayer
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
  const chooseMetric = (id: (typeof METRICS)[number]) => {
    patchShare({ metric: id, scale: id === "grossMargin" ? "level" : "index" })
  }
  const onMetricKey = (event: KeyboardEvent<HTMLButtonElement>, id: (typeof METRICS)[number]) => {
    const next = nextTab(METRICS, id, event.key)
    if (!next) return
    event.preventDefault()
    chooseMetric(next)
    window.requestAnimationFrame(() => document.getElementById(`metric-tab-${next}`)?.focus())
  }
  const onLayerKey = (event: KeyboardEvent<HTMLButtonElement>, id: (typeof LAYERS)[number]) => {
    const next = nextTab(LAYERS, id, event.key)
    if (!next) return
    event.preventDefault()
    patchShare({ layer: next, companies: null })
    window.requestAnimationFrame(() => document.getElementById(`layer-tab-${next}`)?.focus())
  }

  return (
    <div className="swap-in space-y-5">
      <div>
        <h2 className="section-title">{t.timelineTitle}</h2>
        <NextStep to="/judgments">{t.nextTimeline}</NextStep>
        <MethodNote id="read-time" title={t.foldRead} conclusion={t.concludeTime}>
          <p>{data.meta.alignment}</p>
        </MethodNote>
      </div>
      <div className="panel control-deck">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="control-label mb-0">{t.metricTabs}</p>
          <button
            type="button"
            className="text-xs font-medium text-copper underline decoration-copper/40 underline-offset-2 hover:text-paper"
            onClick={() => chooseMetric(metric === "capacity" || metric === "orders" ? "grossMargin" : "capacity")}
          >
            {metric === "capacity" || metric === "orders" ? t.timelineBlankHide : t.timelineBlankToggle}
          </button>
        </div>
      <div className="mt-2 flex flex-wrap gap-2" role="tablist" aria-label={t.metricTabs}>
        {(metric === "capacity" || metric === "orders" ? METRICS : PRIMARY_METRICS).map((id) => (
          <button
            key={id}
            id={`metric-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={metric === id}
            aria-controls="timeline-panel"
            tabIndex={metric === id ? 0 : -1}
            className="tab press"
            onClick={() => chooseMetric(id)}
            onKeyDown={(event) => onMetricKey(event, id)}
          >
            {metricLabel[id]}
          </button>
        ))}
      </div>
      </div>
      <div>
        <p className="control-label">{t.segmentTabs}</p>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.segmentTabs}>
        {LAYERS.map((id) => (
          <button
            key={id}
            id={`layer-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={segment === id}
            aria-controls="timeline-panel"
            tabIndex={segment === id ? 0 : -1}
            className="tab press"
            onClick={() => patchShare({ layer: id, companies: null })}
            onKeyDown={(event) => onLayerKey(event, id)}
          >
            {segmentLabelText(id)}
          </button>
        ))}
      </div>
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="control-label">{t.legendCompanies}</legend>
        {pool.map((company) => {
          const on = selectedIds.includes(company.id)
          return (
            <label
              key={company.id}
              className={cn("filter-chip", on && "filter-chip-on")}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={on}
                onChange={() => {
                  const current = new Set(selectedIds)
                  if (current.has(company.id)) current.delete(company.id)
                  else current.add(company.id)
                  const next = [...current]
                  const allIds = pool.map((item) => item.id)
                  const same = next.length === allIds.length && allIds.every((item) => next.includes(item))
                  patchShare({ companies: same ? null : next })
                }}
              />
              {companyLabel(company, locale)}
            </label>
          )
        })}
      </fieldset>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <div className="seg" role="group" aria-label={t.alignGroup}>
        <button
          type="button"
          aria-pressed={align === "calendar"}
          className={cn("seg-btn press", align === "calendar" && "seg-btn-on")}
          onClick={() => patchShare({ align: "calendar" })}
        >
          {t.alignCalendar}
        </button>
        <button
          type="button"
          aria-pressed={align === "fiscal"}
          className={cn("seg-btn press", align === "fiscal" && "seg-btn-on")}
          onClick={() => patchShare({ align: "fiscal" })}
        >
          {t.alignFiscal}
        </button>
        </div>
        {canUseLevel ? (
          <button
            type="button"
            aria-pressed={useIndex}
            className={cn("btn press", useIndex && "btn-on")}
            onClick={() => patchShare({ scale: scale === "index" ? "level" : "index" })}
          >
            {useIndex ? t.scaleIndex : t.scaleLevel}
          </button>
        ) : null}
      </div>
      </div>
      {align === "fiscal" ? (
        <MethodNote id="fiscal" title={t.fiscalWarningTitle} conclusion={t.concludeFiscal}>
          <p>{t.fiscalWarningBody}</p>
        </MethodNote>
      ) : null}
      {!blank && !canUseLevel && metric !== "grossMargin" && metric !== "capacity" ? (
        <MethodNote id="mixed" title={t.mixedTitle} conclusion={t.concludeMixed}>
          <p>{t.mixedCurrency}</p>
        </MethodNote>
      ) : null}
      {metric === "capacity" ? (
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" checked={outputProxy} onChange={(event) => patchShare({ proxy: event.target.checked })} />
          <span>{t.outputProxy}</span>
        </label>
      ) : null}
      <div id="timeline-panel" role="tabpanel" aria-labelledby={`metric-tab-${metric}`}>
      {selected.length === 0 ? (
        <div role="status" aria-live="polite" className="empty-state text-sm text-muted">
          <p>{t.noCompanies}</p>
          <ChainCue lead={t.noCompaniesNext} />
        </div>
      ) : blank ? (
        <EmptyLane
          kind={metric === "orders" ? "orders" : "capacity"}
          compiledAt={data.meta.compiledAt}
          companies={selected}
          onCapex={metric === "capacity" ? () => chooseMetric("capex") : undefined}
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
            <div role="status" aria-live="polite" className="text-sm text-muted">
              <p>{t.noPoints}</p>
              <ChainCue lead={t.noPointsNext} />
            </div>
          ) : (
            <div className="panel chart-frame">
              <AnnualChart series={series} yFormat={yFormat} unitCaption={axis.caption} />
            </div>
          )}
          <MethodNote id="series" title={t.foldSeries} conclusion={t.concludeSeries}>
            <p>{t.chartNote}</p>
            <SeriesTable series={rawSeries} />
            <ul className="space-y-1">
              {selected
                .filter((company) => gapText(company, plottedMetric))
                .map((company) => (
                  <li key={company.id}>
                    {companyLabel(company, locale)}: {gapText(company, plottedMetric)}
                  </li>
                ))}
            </ul>
          </MethodNote>
        </>
      )}
      </div>
    </div>
  )
}

function EmptyLane({
  kind,
  compiledAt,
  companies,
  onCapex,
}: {
  kind: "orders" | "capacity"
  compiledAt: string
  companies: ChainFile["companies"]
  onCapex?: () => void
}) {
  const { locale } = useLocale()
  const t = useT()
  const titleKey = kind === "orders" ? "emptyOrdersTitle" : "emptyCapacityTitle"
  const bodyKey = kind === "orders" ? "emptyOrdersBody" : "emptyCapacityBody"
  const primary = locale === "en" ? messages.en : messages.zh
  const secondary = locale === "en" ? messages.zh : messages.en
  return (
    <section role="status" aria-live="polite" className="empty-state">
      <h3 className="section-title">{primary[titleKey]}</h3>
      <p className="mt-2 max-w-2xl text-sm text-paper" lang={locale === "en" ? "en" : "zh-CN"}>
        {fill(primary[bodyKey], { date: compiledAt })}
      </p>
      <p className="mt-2 max-w-2xl text-sm text-muted" lang={locale === "en" ? "zh-CN" : "en"}>
        {fill(secondary[bodyKey], { date: compiledAt })}
      </p>
      <p className="mt-2 max-w-2xl text-sm text-muted">{t.emptyLaneNext}</p>
      {onCapex ? (
        <button type="button" onClick={onCapex} className="btn press mt-3 text-paper">
          {t.showCapex}
        </button>
      ) : null}
      <ul className="mt-4 space-y-2 text-sm">
        {companies.map((company) => (
          <li key={company.id}>
            <span className="text-paper">{companyLabel(company, locale)}</span>
            <span className="ml-2 text-muted">{gapText(company, kind)}</span>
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
    return (
      <div role="status" className="text-sm text-muted">
        <p>{t.noPoints}</p>
        <ChainCue lead={t.noPointsNext} />
      </div>
    )
  }
  return (
    <div className="table-frame chart-scroll">
      <p className="px-3 pt-2 text-xs text-faint">{t.scrollHint}</p>
      <table className="data-table min-w-[760px]">
        <thead>
          <tr>
            <th>{t.colCompany}</th>
            <th>{t.colFiscal}</th>
            <th>{t.colPeriod}</th>
            <th className="num">{t.colValue}</th>
            <th>{t.colKind}</th>
            <th>{t.colSource}</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .sort((a, b) => a.point.periodEnd.localeCompare(b.point.periodEnd) || a.company.localeCompare(b.company, locale === "en" ? "en" : "zh"))
            .map((row) => (
              <tr key={`${row.company}-${row.point.periodEnd}-${row.point.kind}`}>
                <td>{row.company}</td>
                <td>{row.point.fiscalLabel}</td>
                <td className="font-mono text-xs">{row.point.periodEnd}</td>
                <td className="num font-mono">{formatValue(row.point.y, row.unit, locale)}</td>
                <td>
                  <KindBadge kind={row.point.kind} />
                </td>
                <td className="text-xs text-muted">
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
