import { useState } from "react"
import { AnnualChart } from "../components/AnnualChart.tsx"
import { Callout, Gate, KindBadge } from "../components/States.tsx"
import { gapText, indexSeries, plotMetric, sameUnit, type PlotSeries } from "../lib/analytics.ts"
import { formatIndex, formatValue } from "../lib/format.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"

const METRICS = [
  { id: "revenue", label: "收入" },
  { id: "grossMargin", label: "毛利率" },
  { id: "inventory", label: "存货" },
  { id: "capex", label: "资本开支" },
  { id: "capacity", label: "产能" },
  { id: "orders", label: "订单" },
] as const

export function TimelinePage() {
  return <Gate>{(data) => <TimelineDesk data={data} />}</Gate>
}

function TimelineDesk({ data }: { data: ChainFile }) {
  const [segment, setSegment] = useState<SegmentId | "all">("devices")
  const [metric, setMetric] = useState<(typeof METRICS)[number]["id"]>("grossMargin")
  const [align, setAlign] = useState<"calendar" | "fiscal">("calendar")
  const [scale, setScale] = useState<"index" | "level">("index")
  const [outputProxy, setOutputProxy] = useState(false)
  const [picked, setPicked] = useState<string[] | null>(null)

  const pool = segment === "all" ? data.companies : data.companies.filter((company) => company.segment === segment)
  const selectedIds = picked ?? pool.map((company) => company.id)
  const selected = pool.filter((company) => selectedIds.includes(company.id))

  const plottedMetric = metric === "capacity" && outputProxy ? "waferShipments" : metric
  const blank = metric === "orders" || (metric === "capacity" && !outputProxy)
  const rawSeries = blank ? [] : plotMetric(selected, plottedMetric, align)
  const levelUnit = sameUnit(rawSeries)
  const useIndex = !blank && plottedMetric !== "grossMargin" && plottedMetric !== "waferShipments" && (scale === "index" || !levelUnit)
  const series: PlotSeries[] = useIndex ? rawSeries.map(indexSeries) : rawSeries
  const yFormat = (value: number) => {
    if (useIndex) return formatIndex(value)
    const unit = series.find((item) => item.unit)?.unit
    return unit ? formatValue(value, unit) : String(value)
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl">统一时间线</h2>
        <p className="text-sm text-muted">{data.meta.alignment}</p>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="指标">
        {METRICS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={metric === item.id}
            className={`rounded-full border px-3 py-1 text-sm ${metric === item.id ? "border-copper text-paper" : "border-line text-muted"}`}
            onClick={() => {
              setMetric(item.id)
              setScale(item.id === "grossMargin" ? "level" : "index")
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(["materials", "devices", "systems", "all"] as const).map((id) => (
          <button
            key={id}
            type="button"
            className={`rounded-full border px-3 py-1 text-sm ${segment === id ? "border-sage text-paper" : "border-line text-muted"}`}
            onClick={() => {
              setSegment(id)
              setPicked(null)
            }}
          >
            {id === "materials" ? "材料" : id === "devices" ? "器件" : id === "systems" ? "整机" : "全部样本"}
          </button>
        ))}
      </div>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">公司</legend>
        {pool.map((company) => {
          const on = selectedIds.includes(company.id)
          return (
            <label key={company.id} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${on ? "border-line bg-panel text-paper" : "border-line text-faint"}`}>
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
              {company.nameZh}
            </label>
          )
        })}
      </fieldset>
      <div className="flex flex-wrap gap-2 text-sm">
        <button type="button" className={`rounded border px-3 py-1 ${align === "calendar" ? "border-copper" : "border-line text-muted"}`} onClick={() => setAlign("calendar")}>
          按自然年对齐
        </button>
        <button type="button" className={`rounded border px-3 py-1 ${align === "fiscal" ? "border-copper" : "border-line text-muted"}`} onClick={() => setAlign("fiscal")}>
          按财年编号对齐
        </button>
        {metric !== "grossMargin" && metric !== "orders" && metric !== "capacity" ? (
          <button
            type="button"
            className="rounded border border-line px-3 py-1 text-muted"
            onClick={() => setScale((value) => (value === "index" ? "level" : "index"))}
          >
            {useIndex ? "当前：指数（首点=100）" : "当前：原值"}
          </button>
        ) : null}
      </div>
      {align === "fiscal" ? (
        <Callout title="财年编号容易排错">
          <p>戴尔 FY2025 会和台积电 2025 自然年落在同一列，但戴尔那一年大部分发生在 2024。表里的期末日期才是对齐依据。</p>
        </Callout>
      ) : null}
      {!blank && scale === "level" && !levelUnit && metric !== "grossMargin" ? (
        <Callout title="原值停用">
          <p>选中的公司不是同一种货币，原值画在一根轴上会误导。图退回指数。原值仍在表里。</p>
        </Callout>
      ) : null}
      {metric === "capacity" ? (
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" checked={outputProxy} onChange={(event) => setOutputProxy(event.target.checked)} />
          <span>把台积电的 12 英寸约当出货量作为产出代理叠上来。这不是产能，也不是稼动率。</span>
        </label>
      ) : null}
      {blank ? (
        <EmptyLane
          title={metric === "orders" ? "订单是空的" : "产能是空的"}
          body={
            metric === "orders"
              ? "没有一家样本公司在这版资料里留下可录入的订单或 backlog。不把资本开支或出货量挪过来充数。"
              : "没有装机产能，也没有稼动率。资本开支的节奏在「资本开支」页签。出货量要单独勾选才会出现。"
          }
          companies={selected}
          metricId={metric}
        />
      ) : (
        <>
          <div className="rounded-lg border border-line bg-panel p-3">
            <AnnualChart series={series} yFormat={yFormat} />
          </div>
          <p className="text-xs text-faint">相邻年份才连线。中间缺一年就断开。空心点是派生或代理。虚线表示整条序列里有这类点。</p>
          <SeriesTable series={rawSeries} />
          <ul className="space-y-1 text-sm text-muted">
            {selected
              .filter((company) => gapText(company, plottedMetric))
              .map((company) => (
                <li key={company.id}>
                  {company.nameZh}：{gapText(company, plottedMetric)}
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
}: {
  title: string
  body: string
  companies: ChainFile["companies"]
  metricId: string
}) {
  return (
    <section className="rounded-lg border border-dashed border-line bg-panel px-4 py-6">
      <h3 className="font-serif text-xl">{title}</h3>
      <p className="mt-2 max-w-2xl text-sm text-muted">{body}</p>
      <ul className="mt-4 space-y-2 text-sm">
        {companies.map((company) => (
          <li key={company.id}>
            <span className="text-paper">{company.nameZh}</span>
            <span className="ml-2 text-muted">{gapText(company, metricId)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function SeriesTable({ series }: { series: PlotSeries[] }) {
  const rows = series.flatMap((item) =>
    item.points.map((point) => ({
      company: item.company.nameZh,
      unit: item.unit,
      definition: item.definition,
      point,
    })),
  )
  if (rows.length === 0) {
    return <p className="text-sm text-muted">选中的公司在这个指标上没有点。</p>
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-panel-2 text-xs text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">公司</th>
            <th className="px-3 py-2 font-medium">财年</th>
            <th className="px-3 py-2 font-medium">期末</th>
            <th className="px-3 py-2 font-medium">原值</th>
            <th className="px-3 py-2 font-medium">口径</th>
            <th className="px-3 py-2 font-medium">来源</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .sort((a, b) => a.point.periodEnd.localeCompare(b.point.periodEnd) || a.company.localeCompare(b.company, "zh"))
            .map((row) => (
              <tr key={`${row.company}-${row.point.periodEnd}-${row.point.kind}`} className="border-t border-line align-top">
                <td className="px-3 py-2">{row.company}</td>
                <td className="px-3 py-2">{row.point.fiscalLabel}</td>
                <td className="px-3 py-2 font-mono text-xs">{row.point.periodEnd}</td>
                <td className="px-3 py-2 font-mono">{formatValue(row.point.y, row.unit)}</td>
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
