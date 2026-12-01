import { useId } from "react"
import { useLocale, useT } from "../i18n/use-t.ts"
import { headlineFor, isCompareSlot, slotMessageKey, type CompareSlot, type ObservedAnchor } from "../lib/application.ts"
import { useShare } from "../lib/use-share.ts"
import { cn, formatIndex, formatPct, formatUsdMillion } from "../lib/format.ts"
import { companyLabel } from "../lib/labels.ts"
import { htmlLang } from "../lib/locale.ts"
import type { ChainFile } from "../lib/types.ts"
import { Fold } from "./Fold.tsx"
import { IndexLanes, ShockMeter } from "./Viz.tsx"

const OPTIONS: CompareSlot[] = ["mid-cycle", "late-capacity", "bullwhip", "ai-divergence", "slider"]

function money(value: number | null, locale: "zh" | "en"): string {
  return value === null ? "—" : formatUsdMillion(value, locale)
}

function anchorLabel(data: ChainFile, anchor: ObservedAnchor, locale: "zh" | "en", metric: string, observed: string): string {
  const company = data.companies.find((item) => item.id === anchor.companyId)
  const name = company ? companyLabel(company, locale) : anchor.companyId
  return `${name} · ${metric} · ${observed}`
}

export function ScenarioCompare({
  data,
  shock,
  left,
  right,
  onLeft,
  onRight,
}: {
  data: ChainFile
  shock: number
  left: CompareSlot
  right: CompareSlot
  onLeft: (slot: CompareSlot) => void
  onRight: (slot: CompareSlot) => void
}) {
  const t = useT()
  const { locale } = useLocale()
  const titleId = useId()
  const share = useShare()
  const leftHeadline = headlineFor(data, left, shock, share.elasticity, share.pack)
  const rightHeadline = headlineFor(data, right, shock, share.elasticity, share.pack)
  const leftName = t[slotMessageKey(left)]
  const rightName = t[slotMessageKey(right)]
  const sameShock = leftHeadline.shockPct === rightHeadline.shockPct

  const read = (value: string, fallback: CompareSlot): CompareSlot => (isCompareSlot(value) ? value : fallback)

  const rows: Array<{ key: string; label: string; left: string; right: string; moved: boolean; title?: string }> = [
    {
      key: "shock",
      label: t.metricShock,
      left: formatPct(leftHeadline.shockPct / 100, locale),
      right: formatPct(rightHeadline.shockPct / 100, locale),
      moved: true,
    },
    {
      key: "materials",
      label: t.metricMaterialsIndex,
      left: formatIndex(leftHeadline.indexes.materials, locale),
      right: formatIndex(rightHeadline.indexes.materials, locale),
      moved: true,
    },
    {
      key: "devices",
      label: t.metricDevicesIndex,
      left: formatIndex(leftHeadline.indexes.devices, locale),
      right: formatIndex(rightHeadline.indexes.devices, locale),
      moved: true,
    },
    {
      key: "systems",
      label: t.metricSystemsIndex,
      left: formatIndex(leftHeadline.indexes.systems, locale),
      right: formatIndex(rightHeadline.indexes.systems, locale),
      moved: true,
    },
    {
      key: "gross-obs",
      label: t.metricGrossObserved,
      left: money(leftHeadline.grossObservedUsdMillion, locale),
      right: money(rightHeadline.grossObservedUsdMillion, locale),
      moved: false,
    },
    {
      key: "gross-scen",
      label: t.metricGrossScenario,
      left: money(leftHeadline.grossScenarioUsdMillion, locale),
      right: money(rightHeadline.grossScenarioUsdMillion, locale),
      moved: true,
    },
    {
      key: "op-obs",
      label: t.metricOpObserved,
      left: money(leftHeadline.operatingObservedUsdMillion, locale),
      right: money(rightHeadline.operatingObservedUsdMillion, locale),
      moved: false,
    },
    {
      key: "op-scen",
      label: t.metricOpScenario,
      left: money(leftHeadline.operatingScenarioUsdMillion, locale),
      right: money(rightHeadline.operatingScenarioUsdMillion, locale),
      moved: true,
    },
    {
      key: "capex",
      label: t.metricCapexObserved,
      left: money(leftHeadline.capexObservedUsdMillion, locale),
      right: money(rightHeadline.capexObservedUsdMillion, locale),
      moved: false,
    },
    {
      key: "capacity",
      label: t.metricCapacityPoints,
      left: String(leftHeadline.capacityPointCount),
      right: String(rightHeadline.capacityPointCount),
      moved: false,
    },
    {
      key: "orders",
      label: t.metricOrdersPoints,
      left: String(leftHeadline.ordersPointCount),
      right: String(rightHeadline.ordersPointCount),
      moved: false,
    },
  ]

  for (const [index, anchor] of leftHeadline.anchors.entries()) {
    const other = rightHeadline.anchors[index]
    const metric = anchor.metricId === "capex" ? t.metricCapex : t.metricInventory
    const title =
      anchor.fromLabel && anchor.toLabel ? `${anchor.fromLabel} → ${anchor.toLabel}` : undefined
    rows.push({
      key: `${anchor.companyId}-${anchor.metricId}`,
      label: anchorLabel(data, anchor, locale, metric, t.anchorObserved),
      left: anchor.ratio === null ? "—" : formatPct(anchor.ratio, locale),
      right: !other || other.ratio === null ? "—" : formatPct(other.ratio, locale),
      moved: false,
      title,
    })
  }

  return (
    <section className="space-y-4" id="scenario-compare" aria-labelledby={titleId}>
      <div>
        <h2 id={titleId} className="section-title">
          {t.compareTitle}
        </h2>
        <p className="section-lede">{t.compareLede}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm text-muted" htmlFor="compare-left">
          {t.compareLeft}
          <select
            id="compare-left"
            className="field"
            value={left}
            onChange={(event) => onLeft(read(event.target.value, "mid-cycle"))}
          >
            {OPTIONS.map((slot) => (
              <option key={slot} value={slot}>
                {t[slotMessageKey(slot)]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-muted" htmlFor="compare-right">
          {t.compareRight}
          <select
            id="compare-right"
            className="field"
            value={right}
            onChange={(event) => onRight(read(event.target.value, "late-capacity"))}
          >
            {OPTIONS.map((slot) => (
              <option key={slot} value={slot}>
                {t[slotMessageKey(slot)]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {sameShock ? <p className="text-sm text-copper">{t.compareSame}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <article className="panel p-4">
          <p className="meter-name">{leftName}</p>
          <p className="shock-readout mt-2">{formatPct(leftHeadline.shockPct / 100, locale)}</p>
          <div className="mt-3">
            <ShockMeter shockPct={leftHeadline.shockPct} label={`${leftName} ${formatPct(leftHeadline.shockPct / 100, locale)}`} />
          </div>
        </article>
        <article className="panel p-4">
          <p className="meter-name">{rightName}</p>
          <p className="shock-readout mt-2">{formatPct(rightHeadline.shockPct / 100, locale)}</p>
          <div className="mt-3">
            <ShockMeter shockPct={rightHeadline.shockPct} label={`${rightName} ${formatPct(rightHeadline.shockPct / 100, locale)}`} />
          </div>
        </article>
      </div>
      <IndexLanes
        leftName={leftName}
        rightName={rightName}
        rows={[
          {
            key: "materials",
            label: t.segMaterials,
            left: leftHeadline.indexes.materials,
            right: rightHeadline.indexes.materials,
            leftText: formatIndex(leftHeadline.indexes.materials, locale),
            rightText: formatIndex(rightHeadline.indexes.materials, locale),
          },
          {
            key: "devices",
            label: t.segDevices,
            left: leftHeadline.indexes.devices,
            right: rightHeadline.indexes.devices,
            leftText: formatIndex(leftHeadline.indexes.devices, locale),
            rightText: formatIndex(rightHeadline.indexes.devices, locale),
          },
          {
            key: "systems",
            label: t.segSystems,
            left: leftHeadline.indexes.systems,
            right: rightHeadline.indexes.systems,
            leftText: formatIndex(leftHeadline.indexes.systems, locale),
            rightText: formatIndex(rightHeadline.indexes.systems, locale),
          },
        ]}
      />
      <Fold id="compare" title={t.foldCompare} lead={t.compareLede}>
      <div className="table-frame chart-scroll">
        <p className="px-3 pt-2 text-xs text-faint md:hidden">{t.chartScrollHint}</p>
        <table className="data-table min-w-[640px]">
          <caption className="sr-only">{t.compareTitle}</caption>
          <thead>
            <tr>
              <th scope="col">{t.metricTabs}</th>
              <th scope="col" className="num" lang={htmlLang(locale)}>
                {leftName}
              </th>
              <th scope="col" className="num" lang={htmlLang(locale)}>
                {rightName}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row" className="text-left font-normal text-muted" title={row.title}>
                  {row.label}
                </th>
                <td className={cn("num font-mono", row.moved && "text-copper")}>{row.left}</td>
                <td className={cn("num font-mono", row.moved && "text-copper")}>{row.right}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </Fold>
    </section>
  )
}
