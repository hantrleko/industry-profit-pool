import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { annualRuns, chartEdge, indexSeries, marginSeries, poolRow, segmentRows, sumPool, type PlotSeries } from "./analytics.ts"
import { evaluateJudgment } from "./judgments.ts"
import { parseChain } from "./parse.ts"
import { profitIndex, shockValueText, shockedUsd } from "./scenario.ts"
import { nextTab } from "./tabs.ts"
import type { PlotPoint } from "./analytics.ts"

const data = parseChain(JSON.parse(readFileSync(resolve("public/data/semiconductor.json"), "utf8")))

function point(x: number): PlotPoint {
  return {
    x,
    y: x,
    kind: "reported",
    fiscalLabel: String(x),
    periodEnd: `${x}-12-31`,
    source: "test source",
    proxyLine: false,
  }
}

describe("fixture", () => {
  it("keeps twenty companies across five layers and blank capacity and orders", () => {
    expect(data.companies).toHaveLength(20)
    expect(data.judgments).toHaveLength(3)
    for (const company of data.companies) {
      expect(company.metrics.find((metric) => metric.id === "capacity")?.points).toEqual([])
      expect(company.metrics.find((metric) => metric.id === "orders")?.points).toEqual([])
      expect(company.metrics.some((metric) => metric.id === "asp")).toBe(false)
    }
  })

  it("keeps wafer shipments out of the capacity series", () => {
    const tsmc = data.companies.find((company) => company.id === "tsmc")
    expect(tsmc?.metrics.find((metric) => metric.id === "waferShipments")?.points).toHaveLength(2)
    expect(tsmc?.metrics.find((metric) => metric.id === "capacity")?.points).toEqual([])
  })

  it("does not line Dell's fiscal 2025 up with calendar 2025", () => {
    const dell = data.companies.find((company) => company.id === "dell")
    const revenue = dell?.metrics.find((metric) => metric.id === "revenue")?.points.find((item) => item.fiscalYear === 2025)
    expect(revenue?.axisYear).toBe(2024)
    expect(revenue?.periodEnd).toBe("2025-01-31")
  })

  it("does not add operating profit into the gross-profit pool", () => {
    const rows = data.companies.map(poolRow)
    const devicesGross = sumPool(segmentRows(rows, "devices"), "grossProfit")
    expect(devicesGross.rows.map((row) => row.company.id).sort()).toEqual(["micron", "sk-hynix", "tsmc"])
    expect(devicesGross.usdMillion).toBeGreaterThan(0)
    expect(sumPool(segmentRows(rows, "devices"), "operatingProfit").rows.map((row) => row.company.id)).toEqual(["samsung"])
    expect(sumPool(segmentRows(rows, "materials"), "grossProfit").rows.map((row) => row.company.id).sort()).toEqual([
      "entegis",
      "sumco",
      "tokyo-ohka",
    ])
    expect(sumPool(segmentRows(rows, "materials"), "operatingProfit").rows.map((row) => row.company.id)).toEqual(["shin-etsu"])
  })

  it("returns null instead of zero when no row has a dollar bridge", () => {
    const rows = data.companies.map(poolRow).map((row) => ({ ...row, usd: null }))
    expect(sumPool(rows, "grossProfit").usdMillion).toBeNull()
    expect(sumPool(rows, "grossProfit").missing.length).toBeGreaterThan(0)
  })
})


  it("keeps derived gross margins distinct from operating-margin proxies", () => {
    const nvda = data.companies.find((company) => company.id === "nvda")
    const samsung = data.companies.find((company) => company.id === "samsung")
    expect(nvda).toBeDefined()
    expect(samsung).toBeDefined()
    const nvdaMargin = marginSeries(nvda ?? data.companies[0]).at(-1)
    // NVDA's 71.1% is a gross margin derived from disclosed gross profit and
    // revenue — provenance is derived, but it is NOT an operating-margin proxy
    expect(nvdaMargin?.operatingProxy).toBe(false)
    expect(nvdaMargin?.point.kind).toBe("derived")
    expect(nvdaMargin?.point.value).toBeCloseTo(71.1, 1)
    // samsung discloses no gross margin, so the operating margin stands in
    const samsungMargin = marginSeries(samsung ?? data.companies[0]).at(-1)
    expect(samsungMargin?.operatingProxy).toBe(true)
  })

describe("scenario", () => {
  it("matches the observed profit when the shock is zero", () => {
    for (const segment of Object.values(data.scenario.segments)) {
      expect(profitIndex(segment.elasticity, 0)).toBe(100)
      expect(shockedUsd(250, segment.elasticity, 0)).toBe(250)
    }
  })

  it("scales device profit by the stated elasticity", () => {
    expect(data.scenario.segments.devices.elasticity).toBe(1.7)
    expect(profitIndex(1.7, 10)).toBeCloseTo(117)
    expect(shockedUsd(100, 1.7, -10)).toBeCloseTo(83)
  })
})

describe("judgments", () => {
  const byId = Object.fromEntries(data.judgments.map((judgment) => [judgment.id, judgment]))

  it("stays pending before any later print is entered", () => {
    expect(evaluateJudgment(byId["margin-path"], {}).status).toBe("pending")
    expect(evaluateJudgment(byId["inventory-sequence"], {}).status).toBe("pending")
    expect(evaluateJudgment(byId["capex-inflection"], {}).status).toBe("pending")
  })

  it("treats the margin anchors as strict bounds", () => {
    const spec = byId["margin-path"]
    expect(evaluateJudgment(spec, { tsmc2026gm: "56.1" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { tsmc2026gm: "62.3" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { tsmc2026gm: "59.0" }).status).toBe("confirmed")
    expect(evaluateJudgment(spec, { tsmc2026gm: "70" }).status).toBe("rejected")
  })

  it("needs both capex prints and rejects the boundary", () => {
    const spec = byId["capex-inflection"]
    expect(evaluateJudgment(spec, { sumco2026: "800" }).status).toBe("incomplete")
    expect(evaluateJudgment(spec, { sumco2026: "2149.27", tsmc2026: "41" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { sumco2026: "800", tsmc2026: "40.9" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { sumco2026: "800", tsmc2026: "41" }).status).toBe("confirmed")
  })

  it("compares inventory growth, not inventory levels", () => {
    const spec = byId["inventory-sequence"]
    expect(evaluateJudgment(spec, { sk2026: "14289390", dell2026: "100", dell2027: "110" }).status).toBe("confirmed")
    expect(evaluateJudgment(spec, { sk2026: "20000000", dell2026: "100", dell2027: "110" }).status).toBe("rejected")
    expect(evaluateJudgment(spec, { sk2026: "100" }).status).toBe("incomplete")
  })
})

describe("chart edge", () => {
  const company = data.companies[0]
  if (!company) throw new Error("fixture has no company")

  function series(xs: number[]): PlotSeries {
    return {
      company,
      unit: "usd_m",
      definition: "test",
      proxySeries: false,
      points: xs.map((x) => point(x)),
    }
  }

  it("stays empty when nothing was reported, including a missing layer", () => {
    expect(chartEdge([])).toBe("empty")
    expect(chartEdge([series([])])).toBe("empty")
  })

  it("does not treat one year as a line", () => {
    expect(chartEdge([series([2024])])).toBe("single-year")
    expect(chartEdge([series([2024]), series([2024])])).toBe("single-year")
  })

  it("plots once two different years exist", () => {
    expect(chartEdge([series([2023, 2024])])).toBe("plot")
    expect(chartEdge([series([2023]), series([2025])])).toBe("plot")
  })
})

describe("scenario slider text", () => {
  it("names reported actuals at zero and scenario simulation anywhere else, without translating the figure", () => {
    expect(shockValueText(0, "+0.0%", "en")).toBe("+0.0%, matches reported actuals")
    expect(shockValueText(0, "+0.0%", "zh")).toBe("+0.0%，等于财报实际值")
    expect(shockValueText(10, "+10.0%", "en")).toBe("+10.0%, scenario simulation")
    expect(shockValueText(-10, "-10.0%", "zh")).toBe("-10.0%，情景测算值")
  })
})

describe("tabs", () => {
  const ids = ["materials", "devices", "systems"] as const

  it("moves along the chain and ignores other keys", () => {
    expect(nextTab(ids, "materials", "ArrowRight")).toBe("devices")
    expect(nextTab(ids, "materials", "ArrowLeft")).toBe("systems")
    expect(nextTab(ids, "devices", "Home")).toBe("materials")
    expect(nextTab(ids, "devices", "End")).toBe("systems")
    expect(nextTab(ids, "devices", "Enter")).toBeNull()
  })
})

describe("chart gaps", () => {
  it("does not draw across a missing year", () => {
    expect(annualRuns([point(2023), point(2025)])).toHaveLength(2)
    expect(annualRuns([point(2023), point(2024), point(2025)])).toHaveLength(1)
  })

  it("does not index a series whose first point is not positive", () => {
    const series = {
      company: data.companies[0],
      unit: "krw_m",
      definition: "test",
      proxySeries: false,
      points: [point(2023), point(2024)],
    } satisfies PlotSeries
    series.points[0] = { ...series.points[0], y: -1 }
    expect(indexSeries(series).points).toEqual([])
    series.points[0] = { ...series.points[0], y: 0 }
    expect(indexSeries(series).points).toEqual([])
  })
})

describe("report", () => {
  const note = readFileSync(resolve("docs/semiconductor-profit-pool-note.md"), "utf8")

  it("carries the three judgments and their dates", () => {
    for (const judgment of data.judgments) {
      expect(note).toContain(judgment.title)
      expect(note).toContain(judgment.verificationDate)
    }
    expect(note).toContain("56.1")
    expect(note).toContain("62.3")
    expect(note).toContain("40.9")
  })
})
