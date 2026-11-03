import { Fragment, useState, type KeyboardEvent } from "react"
import { PoolBars } from "../components/PoolBars.tsx"
import { ScenarioBoard } from "../components/ScenarioBoard.tsx"
import { Callout, Gate, KindBadge } from "../components/States.tsx"
import { fill } from "../i18n/messages.ts"
import { useLocale, useT } from "../i18n/use-t.ts"
import { latestPoint, metricOf, poolRow, toUsd, yoyRatio } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { formatPct, formatUsdMillion, formatValue } from "../lib/format.ts"
import { companyLabel, segmentKicker, segmentLabel } from "../lib/labels.ts"
import { nextTab } from "../lib/tabs.ts"
import type { Company, Segment, SegmentId } from "../lib/types.ts"

const ORDER: SegmentId[] = ["materials", "devices", "systems"]

export function ChainPage() {
  return (
    <Gate>
      {(data) => <ChainDesk data={data} />}
    </Gate>
  )
}

function ChainDesk({ data }: { data: Parameters<typeof ScenarioBoard>[0]["data"] }) {
  const [segmentId, setSegmentId] = useState<SegmentId>("devices")
  const segment = data.segments.find((item) => item.id === segmentId) ?? data.segments[0]
  const companies = data.companies.filter((company) => company.segment === segmentId)
  const rows = data.companies.map(poolRow)
  const { locale } = useLocale()
  const t = useT()
  if (!segment) return null
  const onChainKey = (event: KeyboardEvent<HTMLButtonElement>, id: SegmentId) => {
    const next = nextTab(ORDER, id, event.key)
    if (!next) return
    event.preventDefault()
    setSegmentId(next)
    window.requestAnimationFrame(() => document.getElementById(`chain-tab-${next}`)?.focus())
  }

  return (
    <div className="space-y-8">
      <Callout title={t.howToRead}>
        <p>
          {locale === "en"
            ? "The arrows are the product direction, from materials to devices to systems. Thickness does not encode an amount. Amounts appear only as figures."
            : "箭头是产品从材料到器件再到整机的方向，粗细不编码金额。金额只出现在数字里。"}{" "}
          {data.meta.alignment}
        </p>
      </Callout>
      <p className="text-xs text-faint lg:hidden">{t.chartScrollHint}</p>
      <div
        className="chart-scroll -mx-4 flex snap-x snap-mandatory items-stretch gap-2 px-4 pb-2 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0"
        role="tablist"
        aria-label={t.chainTabs}
      >
        {ORDER.map((id, index) => {
          const item = data.segments.find((segmentItem) => segmentItem.id === id)
          const names = data.companies.filter((company) => company.segment === id)
          if (!item) return null
          return (
            <Fragment key={id}>
              {index > 0 ? (
                <div aria-hidden className="flex w-8 shrink-0 items-center justify-center text-faint lg:w-auto lg:flex-col lg:gap-1">
                  <span className="hidden font-mono text-[11px] tracking-widest lg:inline">{t.productFlow}</span>
                  <span className="text-copper">→</span>
                </div>
              ) : null}
              <button
                type="button"
                id={`chain-tab-${id}`}
                role="tab"
                aria-selected={segmentId === id}
                aria-controls="segment-panel"
                tabIndex={segmentId === id ? 0 : -1}
                onClick={() => setSegmentId(id)}
                onKeyDown={(event) => onChainKey(event, id)}
                className="min-h-44 w-[17.5rem] shrink-0 snap-start rounded-lg border bg-panel p-4 text-left lg:w-auto"
                style={{ borderColor: segmentId === id ? SEGMENT_COLOR[id] : "#35413a" }}
              >
                <p className="font-mono text-[11px] tracking-widest text-faint">{segmentKicker(item, locale)}</p>
                <h2 className="mt-1 font-serif text-2xl">{segmentLabel(item, locale)}</h2>
                <p className="mt-2 text-sm text-muted">{item.summary}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {names.map((company) => (
                    <li key={company.id}>
                      {companyLabel(company, locale)}
                      <span className="ml-2 font-mono text-xs text-faint">{company.ticker}</span>
                    </li>
                  ))}
                </ul>
              </button>
            </Fragment>
          )
        })}
      </div>
      <SegmentDetail segment={segment} companies={companies} />
      <PoolBars rows={rows} highlight={segmentId} />
      <ScenarioBoard data={data} highlight={segmentId} detail={false} />
      <CompanyTable companies={companies} />
      <section>
        <h2 className="font-serif text-2xl">{t.leftBlank}</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {data.gaps.map((gap) => (
            <article key={gap.topic} className="rounded-lg border border-line bg-panel p-4">
              <h3 className="font-medium">{gap.topic}</h3>
              <p className="mt-1 text-sm text-muted">{gap.detail}</p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-sm text-faint">
          {t.notInV1}: {data.meta.notInScope.join(locale === "en" ? "; " : "；")}.
        </p>
      </section>
    </div>
  )
}

function SegmentDetail({ segment, companies }: { segment: Segment; companies: Company[] }) {
  const { locale } = useLocale()
  const t = useT()
  const revenue = companies.map((company) => {
    const metric = metricOf(company, "revenue")
    const point = latestPoint(company, "revenue")
    return { company, metric, point, usd: point && metric ? toUsd(point, metric.unit) : null }
  })
  const convertible = revenue.filter((item) => item.usd)
  const revenueSum = convertible.reduce((total, item) => total + (item.usd?.usdMillion ?? 0), 0)

  return (
    <section id="segment-panel" role="tabpanel" aria-labelledby={`chain-tab-${segment.id}`} className="space-y-4">
      <h2 className="font-serif text-2xl">
        {segmentLabel(segment, locale)}
      </h2>
      <div className="grid gap-3 lg:grid-cols-2">
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">{t.revenueScale}</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {revenue.map((item) => (
              <li key={item.company.id}>
                <span className="text-paper">{companyLabel(item.company, locale)}</span>
                <span className="ml-2 font-mono text-xs text-faint">{item.point?.fiscalLabel ?? t.none}</span>
                <span className="mt-0.5 block text-muted">
                  {item.point && item.metric ? formatValue(item.point.value, item.metric.unit, locale) : "—"}
                  {item.usd && item.metric?.unit !== "usd_m" ? ` · ${formatUsdMillion(item.usd.usdMillion, locale)}` : ""}
                  {item.usd && item.usd.fxKind === "proxy" ? ` · ${t.fxProxy}` : ""}
                  {item.usd && item.usd.fxKind === "derived" ? ` · ${t.fxDerived}` : ""}
                </span>
                {item.company.windowNote ? <span className="block text-xs text-clay">{item.company.windowNote}</span> : null}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            {convertible.length > 0
              ? fill(t.sampleSum, { amount: formatUsdMillion(revenueSum, locale) })
              : t.sampleSumNone}
            {convertible.length !== revenue.length ? ` ${t.noBridgeExcluded}` : ""}
          </p>
        </article>
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">{t.profitChange}</h3>
          <div className="mt-3 space-y-2 text-sm text-muted">
            {segment.profitChange.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <ul className="mt-3 space-y-1 text-sm">
            {companies.map((company) => {
              const change = yoyRatio(company, company.poolBasis)
              if (!change) return null
              return (
                <li key={company.id} className="text-paper">
                  {companyLabel(company, locale)} {company.poolBasis === "grossProfit" ? t.grossProfit : t.operatingProfit}{" "}
                  <span className="font-mono">{formatPct(change.ratio, locale)}</span>
                  <span className="ml-2 text-xs text-faint">
                    {change.from.fiscalLabel} → {change.to.fiscalLabel}
                  </span>
                </li>
              )
            })}
          </ul>
        </article>
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">{t.capacityRhythm}</h3>
          <div className="mt-3 space-y-2 text-sm text-muted">
            {segment.capacityRhythm.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-3 text-xs text-faint">{t.capexPaceNote}</p>
        </article>
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">{t.mainRisks}</h3>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-sm text-muted">
            {segment.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-paper">{segment.leftOut}</p>
        </article>
      </div>
    </section>
  )
}

function CompanyTable({ companies }: { companies: Company[] }) {
  const { locale } = useLocale()
  const t = useT()
  return (
    <section>
      <h2 className="font-serif text-2xl">{t.companiesInLayer}</h2>
      <p className="mt-1 text-xs text-faint">{t.scrollHint}</p>
      <div className="mt-3 overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-panel-2 text-xs text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">{t.colCompany}</th>
              <th className="px-3 py-2 font-medium">{t.colRevenue}</th>
              <th className="px-3 py-2 font-medium">{t.colPool}</th>
              <th className="px-3 py-2 font-medium">{t.colCapex}</th>
              <th className="px-3 py-2 font-medium">{t.colInventory}</th>
              <th className="px-3 py-2 font-medium">{t.colBlank}</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id} className="border-t border-line align-top">
                <td className="px-3 py-3">
                  <p>{companyLabel(company, locale)}</p>
                  <p className="font-mono text-xs text-faint">{company.ticker}</p>
                  <p className="mt-1 text-xs text-muted">{company.role}</p>
                </td>
                <td className="px-3 py-3">
                  <MetricCell company={company} id="revenue" />
                </td>
                <td className="px-3 py-3">
                  <MetricCell company={company} id={company.poolBasis} />
                  {company.poolBasis === "grossProfit" ? (
                    <div className="mt-2">
                      <MetricCell company={company} id="operatingProfit" optional />
                    </div>
                  ) : null}
                </td>
                <td className="px-3 py-3">
                  <MetricCell company={company} id="capex" />
                </td>
                <td className="px-3 py-3">
                  <MetricCell company={company} id="inventory" />
                </td>
                <td className="px-3 py-3 text-muted">
                  <p>{t.ordersBlank} —</p>
                  <p>{t.capacityBlank} —</p>
                  <p className="mt-1 text-xs text-faint">{metricOf(company, "orders")?.gap}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 space-y-2">
        {companies.map((company) => (
          <details key={company.id} className="rounded-lg border border-line bg-panel px-4 py-3">
            <summary className="text-sm">
              {companyLabel(company, locale)}
              <span className="ml-2 font-mono text-xs text-faint">{t.dossier}</span>
            </summary>
            <div className="mt-3 space-y-2 text-sm text-muted">
              <p>
                <span className="text-copper">{t.exposure}. </span>
                {company.exposure}
              </p>
              <ul className="list-disc space-y-1 pl-4">
                {company.risks.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
              {company.anchors.length > 0 ? (
                <ul className="space-y-2">
                  {company.anchors.map((anchor) => (
                    <li key={anchor.label}>
                      <span className="text-copper">{t.anchors}: {anchor.label}. </span>
                      <span className="text-paper">{anchor.value}</span>
                      <span className="mt-1 block text-xs text-faint">{anchor.caution}</span>
                      <span className="mt-1 block text-xs">{anchor.source}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}

function MetricCell({ company, id, optional }: { company: Company; id: string; optional?: boolean }) {
  const { locale } = useLocale()
  const t = useT()
  const metric = metricOf(company, id)
  const point = latestPoint(company, id)
  if (!metric || !point) {
    if (optional) return null
    return (
      <p className="text-muted">
        — <span className="text-xs text-faint">{metric?.gap ?? t.blank}</span>
      </p>
    )
  }
  return (
    <div>
      <p className="font-mono">{formatValue(point.value, metric.unit, locale)}</p>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-faint">
        <span>{point.fiscalLabel}</span>
        <KindBadge kind={point.kind} />
      </p>
      <p className="mt-1 text-xs text-muted">{metric.definition}</p>
    </div>
  )
}
