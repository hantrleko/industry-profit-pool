import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { buildHeadline } from "./application.ts"
import { buildDeskExport, deskCsv, exportFilename, suggestedMemo } from "./export-desk.ts"
import { parseChain } from "./parse.ts"

const data = parseChain(JSON.parse(readFileSync(resolve("public/data/semiconductor.json"), "utf8")))

describe("desk export", () => {
  const doc = buildDeskExport({
    data,
    version: "1.5.0",
    locale: "zh",
    shockPct: 10,
    loadedScenarioId: "mid-cycle",
    compareLeft: "mid-cycle",
    compareRight: "late-capacity",
    memo: "手写备忘",
    exportedAt: "2026-11-03T00:00:00.000Z",
  })

  it("downloads the current teaching view without a live source", () => {
    expect(doc.desk).toBe("industry-profit-pool")
    expect(doc.kind).toBe("teaching-application-fixture")
    expect(doc.version).toBe("1.5.0")
    expect(doc.live).toBe(false)
    expect(doc.compiledAt).toBe("2026-11-02")
    expect(doc.memo).toBe("手写备忘")
    expect(doc.companies).toHaveLength(20)
    expect(doc.loadedScenarioId).toBe("mid-cycle")
    expect(doc.headline.capacityPointCount).toBe(0)
    expect(doc.headline.ordersPointCount).toBe(0)
    expect(doc.compare.left.indexes.devices).toBeCloseTo(117)
    expect(doc.compare.right.indexes.devices).toBeCloseTo(83)
    expect(doc.compare.left.shockPct).toBe(10)
    expect(doc.compare.right.shockPct).toBe(-10)
    const text = JSON.stringify(doc)
    expect(text).not.toMatch(/yahoo|binance|nasdaq|marketdata|quote/i)
    expect(text).toContain("teaching-application-fixture")
    expect(exportFilename("json", "1.5.0", doc.compiledAt)).toBe("industry-profit-pool-1.5.0-2026-11-02.json")
    expect(exportFilename("csv", "1.5.0", doc.compiledAt)).toBe("industry-profit-pool-1.5.0-2026-11-02.csv")
    expect(exportFilename("memo", "1.5.0", doc.compiledAt)).toBe("industry-profit-pool-1.5.0-2026-11-02.memo.txt")
  })

  it("writes one csv table for headlines, blanks, and companies", () => {
    const csv = deskCsv(doc)
    const lines = csv.trim().split("\n")
    expect(lines[0]).toBe("record,id,segment,metric,fiscalLabel,observed,scenario,index,shockPct,note")
    expect(csv).toContain("fixture-blank")
    expect(csv).toContain("live:false")
    expect(csv).toContain("mid-cycle")
    expect(csv).toContain("late-capacity")
    const companies = lines.filter((line) => line.startsWith("company,"))
    expect(companies).toHaveLength(20)
    for (const line of companies) expect(line.split(",")).toHaveLength(10)
    const capacity = lines.find((line) => line.startsWith("blank,capacity,"))
    expect(capacity).toContain(",0,")
    expect(capacity).toContain("fixture-blank")
  })


  it("exports the same elasticities the desk shows when a pack is loaded", () => {
    const doc = buildDeskExport({
      data,
      version: "2.1.0",
      locale: "zh",
      shockPct: 15,
      loadedScenarioId: "ai-divergence",
      compareLeft: "slider",
      compareRight: "ai-divergence",
      memo: "x",
      exportedAt: "2026-11-03T00:00:00.000Z",
    })
    // systems must follow the fixture profile (94.0), never the chain default (106.75)
    expect(doc.headline.indexes.systems).toBeCloseTo(94.0, 6)
    expect(doc.headline.indexes.design).toBeCloseTo(139.0, 6)
    expect(doc.compare.left.indexes.systems).toBeCloseTo(94.0, 6)
    // company rows use the same resolution: a systems company's scenario value
    // equals its observed pool shocked at the fixture elasticity (-0.4), not the default
    const dell = doc.companies.find((row) => row.id === "dell")
    expect(dell).toBeDefined()
    if (dell?.observedUsdMillion != null && dell.scenarioUsdMillion != null) {
      expect(dell.scenarioUsdMillion / dell.observedUsdMillion).toBeCloseTo(1 + -0.4 * 0.15, 6)
    }
    // csv carries all five layers in the headline block and the compare block
    const csv = deskCsv(doc)
    const headlineRows = csv.split("\n").filter((line) => line.startsWith("headline,") && line.includes("profitIndex"))
    expect(headlineRows).toHaveLength(5)
    const compareRows = csv.split("\n").filter((line) => line.startsWith("compare,"))
    expect(compareRows.length % 5).toBe(0)
    expect(csv).toContain(",design,")
    expect(csv).toContain(",equipment,")
  })

  it("drafts a memo from the live headline", () => {
    const headline = buildHeadline(data, 10, "slider")
    const zh = suggestedMemo("zh", {
      compiledAt: data.meta.compiledAt,
      shockPct: 10,
      loadedName: "周期中段",
      leftName: "周期中段",
      rightName: "周期后段 · 开支仍在",
      headline,
    })
    const en = suggestedMemo("en", {
      compiledAt: data.meta.compiledAt,
      shockPct: -10,
      loadedName: "Late cycle, spending still on the books",
      leftName: "Mid-cycle",
      rightName: "Late cycle, spending still on the books",
      headline: buildHeadline(data, -10, "slider"),
    })
    expect(zh).toContain("教学")
    expect(zh).toContain("2026-11-02")
    expect(zh).toContain("产能点数 0")
    expect(zh).toContain("订单点数 0")
    expect(en.toLowerCase()).toContain("teaching")
    expect(en).toContain("Capacity points 0")
    expect(en.toLowerCase()).not.toContain("target price")
  })
})
