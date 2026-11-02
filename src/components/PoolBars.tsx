import { useState } from "react"
import { segmentRows, sumPool, type PoolRow } from "../lib/analytics.ts"
import { SEGMENT_COLOR } from "../lib/colors.ts"
import { formatUsdMillion, kindLabel } from "../lib/format.ts"
import type { SegmentId } from "../lib/types.ts"

const ORDER: SegmentId[] = ["materials", "devices", "systems"]

export function PoolBars({ rows, highlight }: { rows: PoolRow[]; highlight: SegmentId }) {
  const [log, setLog] = useState(false)
  const positives = rows.map((row) => row.usd?.usdMillion ?? 0).filter((value) => value > 0)
  const max = Math.max(...positives, 1)
  const min = Math.min(...positives, max)

  const widthOf = (usd: number) => {
    if (!log) return (usd / max) * 100
    if (min === max) return 100
    return ((Math.log10(usd) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * 100
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl">最近财年的利润对照</h2>
          <p className="text-sm text-muted">实心是毛利，斜线是营业利润。两种口径分开加总，不能合成一个产业利润池。</p>
        </div>
        <button
          type="button"
          className="rounded-full border border-line px-3 py-1 text-sm text-muted"
          onClick={() => setLog((value) => !value)}
          aria-pressed={log}
        >
          {log ? "对数刻度：开" : "对数刻度：关"}
        </button>
      </div>
      <p className="text-sm text-muted">
        线性比例会把硅片公司压成一条线。这是收入和毛利的规模差，不是图坏了。对数只改变画法。
      </p>
      <div className="space-y-5">
        {ORDER.map((id) => {
          const group = segmentRows(rows, id)
          const gross = sumPool(group, "grossProfit")
          const operating = sumPool(group, "operatingProfit")
          return (
            <div key={id} className={highlight === id ? "opacity-100" : "opacity-80"}>
              <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <span className="font-medium" style={{ color: SEGMENT_COLOR[id] }}>
                  {id === "materials" ? "上游材料" : id === "devices" ? "核心器件" : "下游整机"}
                </span>
                <span className="text-muted">
                  毛利合计 {gross.usdMillion === null ? "—" : formatUsdMillion(gross.usdMillion)}
                  {gross.rows.length === 0 ? "（这一层没有毛利样本）" : ""}
                </span>
                <span className="text-muted">
                  营业利润合计 {operating.usdMillion === null ? "—" : formatUsdMillion(operating.usdMillion)}
                  {operating.rows.length === 0 ? "（没有单独列出的营业利润样本）" : ""}
                </span>
              </div>
              <ul className="space-y-2">
                {group.map((row) => {
                  const usd = row.usd?.usdMillion
                  return (
                    <li key={row.company.id} className="grid grid-cols-[8.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[12rem_1fr]">
                      <span>
                        {row.company.nameZh}
                        <span className="mt-0.5 block font-mono text-[11px] text-faint">
                          {row.point.fiscalLabel}
                          {row.metricId === "operatingProfit" ? " · 营业利润" : " · 毛利"}
                        </span>
                        <span className="mt-0.5 block font-mono text-xs text-muted">
                          {usd === undefined || usd === null ? "无美元桥" : formatUsdMillion(usd)}
                          {row.usd && row.usd.fxKind !== "reported" ? ` · ${kindLabel(row.usd.fxKind)}汇率` : ""}
                        </span>
                      </span>
                      <span className="h-3 rounded-sm bg-panel-2">
                        {usd && usd > 0 ? (
                          <span
                            className="block h-3 rounded-sm"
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
            </div>
          )
        })}
      </div>
    </section>
  )
}
