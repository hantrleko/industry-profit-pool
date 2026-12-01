import { describe, expect, it } from "vitest"
import raw from "../../public/data/semiconductor.json"
import { parseChain } from "./parse.ts"

function cloneData(): unknown {
  return JSON.parse(JSON.stringify(raw)) as unknown
}

function firstPoint(data: unknown): Record<string, unknown> {
  const root = data as {
    companies: { metrics: { points: Record<string, unknown>[] }[] }[]
  }
  const metric = root.companies[0].metrics.find((item) => item.points.length > 0)
  if (!metric) throw new Error("fixture has no points")
  return metric.points[0]
}

function firstMetric(data: unknown): { points: Record<string, unknown>[]; unit: string; id: string } {
  const root = data as {
    companies: { metrics: { points: Record<string, unknown>[]; unit: string; id: string }[] }[]
  }
  return root.companies[0].metrics[0]
}

describe("parseChain contract validation", () => {
  it("accepts the real published data file", () => {
    const data = parseChain(cloneData())
    expect(data.companies).toHaveLength(20)
    expect(data.segments).toHaveLength(5)
  })

  it("rejects a calendar date that does not exist", () => {
    const data = cloneData()
    firstPoint(data).periodEnd = "2025-02-30"
    expect(() => parseChain(data)).toThrow(/日历日/)
  })

  it("rejects a non-integer fiscal year", () => {
    const data = cloneData()
    firstPoint(data).fiscalYear = 2024.5
    expect(() => parseChain(data)).toThrow(/整数/)
  })

  it("rejects duplicate observations inside one metric", () => {
    const data = cloneData()
    const metric = firstMetric(data)
    const original = metric.points[0]
    metric.points.push({ ...original })
    expect(() => parseChain(data)).toThrow(/重复观察/)
  })

  it("rejects duplicate metric ids inside one company", () => {
    const data = cloneData()
    const root = data as {
      companies: { metrics: { id: string }[] }[]
    }
    const metrics = root.companies[0].metrics
    metrics.push(JSON.parse(JSON.stringify(metrics[0])))
    expect(() => parseChain(data)).toThrow(/指标编号在公司内重复/)
  })

  it("rejects an axis year disconnected from the period end", () => {
    const data = cloneData()
    const point = firstPoint(data)
    const endYear = Number(String(point.periodEnd).slice(0, 4))
    point.axisYear = endYear - 2
    point.fiscalYear = endYear - 2
    expect(() => parseChain(data)).toThrow(/脱节/)
  })

  it("rejects a money metric measured in a physical unit", () => {
    const data = cloneData()
    const root = data as {
      companies: { metrics: { id: string; unit: string }[] }[]
    }
    const revenue = root.companies
      .flatMap((company) => company.metrics)
      .find((metric) => metric.id === "revenue")
    if (!revenue) throw new Error("fixture has no revenue metric")
    revenue.unit = "wafers"
    expect(() => parseChain(data)).toThrow(/货币单位/)
  })

  it("rejects a scenario whose shock minimum is not below the maximum", () => {
    const data = cloneData() as { scenario: { shockMinPct: number; shockMaxPct: number } }
    data.scenario.shockMinPct = 30
    data.scenario.shockMaxPct = -30
    expect(() => parseChain(data)).toThrow(/下限必须小于上限/)
  })

  it("does not treat legitimate gaps as errors", () => {
    const data = cloneData()
    const root = data as {
      companies: { metrics: { id: string; points: Record<string, unknown>[] }[] }[]
    }
    // remove a middle-year revenue point wherever one exists — a legitimate missing year
    for (const company of root.companies) {
      for (const metric of company.metrics) {
        if (metric.id === "revenue" && metric.points.length >= 3) {
          metric.points.splice(1, 1)
        }
      }
    }
    expect(() => parseChain(data)).not.toThrow()
  })

  it("does not treat a missing FX bridge as an error", () => {
    const data = cloneData()
    const root = data as {
      companies: { metrics: { points: { usdBridge?: unknown }[] }[] }[]
    }
    for (const company of root.companies) {
      for (const metric of company.metrics) {
        for (const point of metric.points) {
          delete point.usdBridge
        }
      }
    }
    expect(() => parseChain(data)).not.toThrow()
  })
})
