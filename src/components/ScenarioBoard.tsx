import { useState } from "react"
import { poolRow } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { formatIndex, formatPct, formatUsdMillion } from "../lib/format.ts"
import { profitIndex, shockedUsd } from "../lib/scenario.ts"
import type { ChainFile, SegmentId } from "../lib/types.ts"
import { Callout } from "./States.tsx"

const ORDER: SegmentId[] = ["materials", "devices", "systems"]

export function ScenarioBoard({
  data,
  highlight,
  detail,
}: {
  data: ChainFile
  highlight?: SegmentId
  detail: boolean
}) {
  const { scenario } = data
  const [shock, setShock] = useState(0)
  const rows = data.companies.map(poolRow)

  return (
    <section className="space-y-4" aria-labelledby="scenario-heading">
      <div>
        <h2 id="scenario-heading" className="font-serif text-2xl">
          需求情景
        </h2>
        <p className="text-sm text-muted">滑杆移动的是情景指数。观察值留在原处，不会被改写。</p>
      </div>
      <Callout title="情景，不是预测">
        <p>{scenario.disclaimer}</p>
      </Callout>
      <div className="rounded-lg border border-line bg-panel p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="demand-shock" className="text-sm text-muted">
            需求冲击
          </label>
          <p className="font-mono text-2xl text-copper">{formatPct(shock / 100)}</p>
        </div>
        <input
          id="demand-shock"
          type="range"
          min={scenario.shockMinPct}
          max={scenario.shockMaxPct}
          step={scenario.shockStepPct}
          value={shock}
          onChange={(event) => setShock(Number(event.target.value))}
          aria-valuetext={formatPct(shock / 100)}
        />
        <p className="mt-1 font-mono text-xs text-faint">
          情景指数 = 100 × (1 + 弹性 × 需求冲击)。冲击为 0 时指数是 100。
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {ORDER.map((id) => {
          const segment = data.segments.find((item) => item.id === id)
          const spec = scenario.segments[id]
          const index = profitIndex(spec.elasticity, shock)
          const active = highlight === id
          return (
            <article
              key={id}
              className="rounded-lg border bg-panel p-4"
              style={{ borderColor: active ? SEGMENT_COLOR[id] : "#35413a" }}
            >
              <p className="font-mono text-[11px] tracking-widest text-faint">{segment?.nameEn}</p>
              <h3 className="font-serif text-xl">{segment?.nameZh}</h3>
              <p className="mt-3 font-mono text-3xl" style={{ color: SEGMENT_COLOR[id] }}>
                {formatIndex(index)}
              </p>
              <p className="text-xs text-muted">利润指数 · 弹性 {spec.elasticity}</p>
              {shock === 0 ? <p className="mt-2 text-xs text-sage">与观察值相同</p> : <p className="mt-2 text-xs text-copper">情景</p>}
              {detail ? <p className="mt-3 text-sm text-muted">{spec.rationale}</p> : null}
            </article>
          )
        })}
      </div>
      {detail ? (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-panel-2 text-xs text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">公司</th>
                <th className="px-3 py-2 font-medium">观察口径</th>
                <th className="px-3 py-2 font-medium">最近财年</th>
                <th className="px-3 py-2 font-medium">观察利润</th>
                <th className="px-3 py-2 font-medium">情景利润</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const elasticity = scenario.segments[row.company.segment].elasticity
                const shocked = row.usd ? shockedUsd(row.usd.usdMillion, elasticity, shock) : null
                return (
                  <tr key={row.company.id} className="border-t border-line">
                    <td className="px-3 py-2">
                      {row.company.nameZh}
                      <span className="ml-2 font-mono text-xs text-faint">{row.company.ticker}</span>
                    </td>
                    <td className="px-3 py-2 text-muted">{row.metricId === "grossProfit" ? "毛利" : "营业利润"}</td>
                    <td className="px-3 py-2 font-mono text-xs">{row.point.fiscalLabel}</td>
                    <td className="px-3 py-2 font-mono">{row.usd ? formatUsdMillion(row.usd.usdMillion) : "—"}</td>
                    <td className="px-3 py-2 font-mono text-copper">
                      {shocked === null ? "—" : formatUsdMillion(shocked)}
                      <span className="ml-2 text-[11px] text-faint">情景</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muted">
          公司一级的情景金额在「需求情景」页。那里每一行都标着情景，和观察利润并排。
        </p>
      )}
    </section>
  )
}
