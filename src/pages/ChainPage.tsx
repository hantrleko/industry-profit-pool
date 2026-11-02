import { useState } from "react"
import { PoolBars } from "../components/PoolBars.tsx"
import { ScenarioBoard } from "../components/ScenarioBoard.tsx"
import { Callout, Gate, KindBadge } from "../components/States.tsx"
import { latestPoint, metricOf, poolRow, toUsd, yoyRatio } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { formatPct, formatUsdMillion, formatValue } from "../lib/format.ts"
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
  if (!segment) return null

  return (
    <div className="space-y-8">
      <Callout title="怎么读这张图">
        <p>
          箭头是产品从材料到器件再到整机的方向，粗细不编码金额。金额只出现在数字里。{data.meta.alignment}
        </p>
      </Callout>
      <div className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-stretch">
        {ORDER.map((id, index) => {
          const item = data.segments.find((segmentItem) => segmentItem.id === id)
          const names = data.companies.filter((company) => company.segment === id)
          if (!item) return null
          return (
            <div key={id} className="contents">
              {index > 0 ? (
                <div className="flex items-center justify-center text-faint lg:flex-col">
                  <span className="font-mono text-[11px] tracking-widest lg:rotate-0">产品流向</span>
                  <span aria-hidden className="rotate-90 px-2 text-copper lg:rotate-0 lg:px-0 lg:py-2">
                    →
                  </span>
                </div>
              ) : null}
              <button
                type="button"
                aria-pressed={segmentId === id}
                onClick={() => setSegmentId(id)}
                className="rounded-lg border bg-panel p-4 text-left"
                style={{ borderColor: segmentId === id ? SEGMENT_COLOR[id] : "#35413a" }}
              >
                <p className="font-mono text-[11px] tracking-widest text-faint">{item.nameEn}</p>
                <h2 className="mt-1 font-serif text-2xl">{item.nameZh}</h2>
                <p className="mt-2 text-sm text-muted">{item.summary}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {names.map((company) => (
                    <li key={company.id}>
                      {company.nameZh}
                      <span className="ml-2 font-mono text-xs text-faint">{company.ticker}</span>
                    </li>
                  ))}
                </ul>
              </button>
            </div>
          )
        })}
      </div>
      <SegmentDetail segment={segment} companies={companies} />
      <PoolBars rows={rows} highlight={segmentId} />
      <ScenarioBoard data={data} highlight={segmentId} detail={false} />
      <CompanyTable companies={companies} />
      <section>
        <h2 className="font-serif text-2xl">这版资料故意留白的地方</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {data.gaps.map((gap) => (
            <article key={gap.topic} className="rounded-lg border border-line bg-panel p-4">
              <h3 className="font-medium">{gap.topic}</h3>
              <p className="mt-1 text-sm text-muted">{gap.detail}</p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-sm text-faint">不在 V1：{data.meta.notInScope.join("；")}。</p>
      </section>
    </div>
  )
}

function SegmentDetail({ segment, companies }: { segment: Segment; companies: Company[] }) {
  const revenue = companies.map((company) => {
    const metric = metricOf(company, "revenue")
    const point = latestPoint(company, "revenue")
    return { company, metric, point, usd: point && metric ? toUsd(point, metric.unit) : null }
  })
  const convertible = revenue.filter((item) => item.usd)
  const revenueSum = convertible.reduce((total, item) => total + (item.usd?.usdMillion ?? 0), 0)

  return (
    <section className="space-y-4" aria-labelledby="segment-detail">
      <h2 id="segment-detail" className="font-serif text-2xl">
        {segment.nameZh}
      </h2>
      <div className="grid gap-3 lg:grid-cols-2">
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">收入尺度</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {revenue.map((item) => (
              <li key={item.company.id}>
                <span className="text-paper">{item.company.nameZh}</span>
                <span className="ml-2 font-mono text-xs text-faint">{item.point?.fiscalLabel ?? "无"}</span>
                <span className="mt-0.5 block text-muted">
                  {item.point && item.metric ? formatValue(item.point.value, item.metric.unit) : "—"}
                  {item.usd ? ` · 约 ${formatUsdMillion(item.usd.usdMillion)}` : ""}
                  {item.usd && item.usd.fxKind !== "reported" ? ` · ${item.usd.fxKind === "proxy" ? "借用汇率" : "派生汇率"}` : ""}
                </span>
                {item.company.windowNote ? <span className="block text-xs text-clay">{item.company.windowNote}</span> : null}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            {convertible.length > 0
              ? `可换算样本合计约 ${formatUsdMillion(revenueSum)}。这是样本相加，不是产业规模，财年也没有对齐。`
              : "这一层没有可换算成美元的收入。"}
            {convertible.length !== revenue.length ? " 没有汇率桥的公司不计入合计。" : ""}
          </p>
        </article>
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">利润变化</h3>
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
                  {company.nameZh} {company.poolBasis === "grossProfit" ? "毛利" : "营业利润"}{" "}
                  <span className="font-mono">{formatPct(change.ratio)}</span>
                  <span className="ml-2 text-xs text-faint">
                    {change.from.fiscalLabel} → {change.to.fiscalLabel}
                  </span>
                </li>
              )
            })}
          </ul>
        </article>
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">产能扩张节奏</h3>
          <div className="mt-3 space-y-2 text-sm text-muted">
            {segment.capacityRhythm.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-3 text-xs text-faint">利用率、装机产能和订单在资料里是空的。这里的节奏来自资本开支和公司自己的定性说明。</p>
        </article>
        <article className="rounded-lg border border-line bg-panel p-4">
          <h3 className="font-mono text-[11px] tracking-widest text-copper">主要风险</h3>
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
  return (
    <section>
      <h2 className="font-serif text-2xl">这一层的公司</h2>
      <div className="mt-3 overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-panel-2 text-xs text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">公司</th>
              <th className="px-3 py-2 font-medium">最近收入</th>
              <th className="px-3 py-2 font-medium">利润池</th>
              <th className="px-3 py-2 font-medium">资本开支</th>
              <th className="px-3 py-2 font-medium">存货</th>
              <th className="px-3 py-2 font-medium">订单 / 产能</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id} className="border-t border-line align-top">
                <td className="px-3 py-3">
                  <p>{company.nameZh}</p>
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
                  <p>订单 —</p>
                  <p>产能 —</p>
                  <p className="mt-1 text-xs text-faint">{metricOf(company, "orders")?.gap}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function MetricCell({ company, id, optional }: { company: Company; id: string; optional?: boolean }) {
  const metric = metricOf(company, id)
  const point = latestPoint(company, id)
  if (!metric || !point) {
    if (optional) return null
    return <p className="text-muted">— <span className="text-xs text-faint">{metric?.gap ?? "空白"}</span></p>
  }
  return (
    <div>
      <p className="font-mono">{formatValue(point.value, metric.unit)}</p>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-faint">
        <span>{point.fiscalLabel}</span>
        <KindBadge kind={point.kind} />
      </p>
      <p className="mt-1 text-xs text-muted">{metric.definition}</p>
    </div>
  )
}
