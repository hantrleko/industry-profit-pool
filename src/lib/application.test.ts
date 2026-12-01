import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { yoyRatio } from "./analytics.ts"
import {
  APPLICATION_SCENARIOS,
  TEACHING_MARK,
  applicationScenario,
  buildHeadline,
  coverageUnderScenario,
  headlineFor,
  shockForSlot,
} from "./application.ts"
import { parseChain } from "./parse.ts"
import { clampShock } from "./scenario.ts"

const data = parseChain(JSON.parse(readFileSync(resolve("public/data/semiconductor.json"), "utf8")))

describe("application scenarios", () => {
  it("ships four named teaching fixtures on the existing shock grid", () => {
    expect(APPLICATION_SCENARIOS.map((item) => item.id)).toEqual(["mid-cycle", "late-capacity", "bullwhip", "ai-divergence"])
    expect(TEACHING_MARK.zh).toContain("教学")
    expect(TEACHING_MARK.en.toLowerCase()).toContain("teaching")
    expect(TEACHING_MARK.en.toLowerCase()).toContain("not a forecast")
    for (const item of APPLICATION_SCENARIOS) {
      expect(clampShock(data.scenario, item.shockPct)).toBe(item.shockPct)
      expect(applicationScenario(item.id).shockPct).toBe(item.shockPct)
    }
  })

  it("spreads profit indexes with the fixture elasticities and leaves blanks blank", () => {
    const mid = headlineFor(data, "mid-cycle", 0)
    const late = headlineFor(data, "late-capacity", 0)
    expect(mid.shockPct).toBe(10)
    expect(late.shockPct).toBe(-10)
    expect(shockForSlot("slider", 0)).toBe(0)
    expect(mid.indexes.devices).toBeCloseTo(117)
    expect(mid.indexes.materials).toBeCloseTo(109)
    expect(mid.indexes.systems).toBeCloseTo(104.5)
    expect(late.indexes.devices).toBeCloseTo(83)
    expect(late.indexes.devices).toBeLessThan(late.indexes.materials)
    expect(late.indexes.materials).toBeLessThan(late.indexes.systems)
    expect(mid.capexObservedUsdMillion).toBeCloseTo(late.capexObservedUsdMillion ?? Number.NaN)
    expect(mid.capacityPointCount).toBe(0)
    expect(late.ordersPointCount).toBe(0)
    expect(mid.anchors.map((anchor) => anchor.companyId)).toEqual(["tsmc", "sk-hynix", "dell"])
    for (const anchor of mid.anchors) {
      const company = data.companies.find((item) => item.id === anchor.companyId)
      expect(company).toBeDefined()
      expect(anchor.ratio).toBe(company ? (yoyRatio(company, anchor.metricId)?.ratio ?? null) : null)
      expect(anchor.ratio).not.toBeNull()
    }
    expect(mid.anchors.map((anchor) => anchor.ratio)).toEqual(late.anchors.map((anchor) => anchor.ratio))
  })



  it("resolves a loaded pack's profile through the slider slot exactly once", () => {
    // ai-divergence loaded: the desk must use the fixture profile, not chain defaults
    const desk = buildHeadline(data, 15, "slider", {}, "ai-divergence")
    expect(desk.indexes.design).toBeCloseTo(139.0, 6)
    expect(desk.indexes.systems).toBeCloseTo(94.0, 6)
    // without the pack the same shock falls back to chain defaults (systems 106.75)
    const plain = buildHeadline(data, 15, "slider")
    expect(plain.indexes.systems).toBeCloseTo(106.75, 6)
    // a user override wins over the fixture profile for that layer only
    const overridden = buildHeadline(data, 15, "slider", { design: 2.0 }, "ai-divergence")
    expect(overridden.indexes.design).toBeCloseTo(130.0, 6)
    expect(overridden.indexes.systems).toBeCloseTo(94.0, 6)
    // the current-desk compare slot resolves identically
    const compare = headlineFor(data, "slider", 15, {}, "ai-divergence")
    expect(compare.indexes.systems).toBeCloseTo(94.0, 6)
    expect(compare.indexes.design).toBeCloseTo(139.0, 6)
  })

  it("pairs the coverage numerator and denominator on the same companies", () => {
    const reading = coverageUnderScenario(data, 0, "slider")
    // only companies whose latest gross profit and capex share one period end,
    // both convertible to USD — not the wider gross-pool population
    expect(reading.companyCount).toBe(12)
    expect(reading.included).toHaveLength(12)
    // hand-checked against the fixture: paired gross 276,619 / paired capex 49,441 ≈ 5.59
    expect(reading.grossCoverage).toBeCloseTo(5.59, 2)
    // every excluded company carries a reason, and nothing enters silently
    expect(reading.companyCount + reading.excluded.length).toBe(data.companies.length)
    for (const entry of reading.excluded) {
      expect(["operating-basis", "no-gross", "no-capex", "period-mismatch", "no-usd"]).toContain(entry.reason)
    }
  })

  it("matches observed pool sums when the shock is zero", () => {
    const live = buildHeadline(data, 0, "slider")
    expect(live.grossScenarioUsdMillion).toBeCloseTo(live.grossObservedUsdMillion ?? Number.NaN)
    expect(live.operatingScenarioUsdMillion).toBeCloseTo(live.operatingObservedUsdMillion ?? Number.NaN)
    expect(live.indexes.materials).toBe(100)
    expect(live.indexes.devices).toBe(100)
    expect(live.indexes.systems).toBe(100)
  })
})
