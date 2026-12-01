import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import {
  capexIntensitySeries,
  capexWfeBridge,
  companyInView,
  cyclePhase,
  inventoryRevenueSpread,
  poolYears,
  profitCoverageSeries,
  profitPoolMigration,
  segmentsForView,
} from "./cycle-analytics.ts"
import { alignedYearPair, computeYoy } from "./analytics.ts"
import { parseChain } from "./parse.ts"
import { parseShare, serializeShare, DEFAULT_SHARE } from "./share.ts"

const data = parseChain(JSON.parse(readFileSync(resolve("public/data/semiconductor.json"), "utf8")))
const nvda = data.companies.find((company) => company.id === "nvda")
const tsmc = data.companies.find((company) => company.id === "tsmc")

describe("cycle analytics engine", () => {
  it("splits the chain into five layers or the V1 three-layer baseline", () => {
    expect(segmentsForView("five")).toEqual(["equipment", "materials", "devices", "design", "systems"])
    expect(segmentsForView("baseline")).toEqual(["materials", "devices", "systems"])
    expect(nvda && companyInView(nvda, "five")).toBe(true)
    expect(nvda && companyInView(nvda, "baseline")).toBe(false)
    expect(tsmc && companyInView(tsmc, "baseline")).toBe(true)
  })

  it("keeps pool shares summing to one in the latest shared year", () => {
    const years = poolYears(data.companies)
    const year = years.at(-1)
    expect(year).toBeDefined()
    const shares = profitPoolMigration(data.companies, "grossProfit", year ?? 0)
    expect(shares).not.toBeNull()
    const total = (shares ?? []).reduce((sum, row) => sum + row.share, 0)
    expect(total).toBeCloseTo(1, 6)
    const operating = profitPoolMigration(data.companies, "operatingProfit", year ?? 0)
    // gross and operating pools never mix: the two bases price different companies,
    // so the pooled USD totals must differ
    const grossUsd = (shares ?? []).reduce((sum, row) => sum + row.usdMillion, 0)
    const operatingUsd = (operating ?? []).reduce((sum, row) => sum + row.usdMillion, 0)
    expect(grossUsd).toBeGreaterThan(0)
    expect(operatingUsd).toBeGreaterThan(0)
    expect(grossUsd).not.toBeCloseTo(operatingUsd, 0)
  })

  it("reproduces NVIDIA profit-to-capex coverage from the SEC fixture", () => {
    const coverage = profitCoverageSeries(nvda ?? data.companies[0])
    const latest = coverage.at(-1)
    // NVDA FY2026: gross profit 153,463 / capex 6,042 ≈ 25.40
    expect(latest?.value).toBeCloseTo(25.4, 1)
  })

  it("reproduces NVIDIA capex intensity from the SEC fixture", () => {
    const intensity = capexIntensitySeries(nvda ?? data.companies[0])
    const latest = intensity.at(-1)
    // NVDA FY2026: capex 6,042 / revenue 215,938 ≈ 2.8%
    expect(latest?.value).toBeCloseTo(2.8, 1)
  })

  it("computes the inventory-revenue scissors spread in percentage points", () => {
    const spread = inventoryRevenueSpread(nvda ?? data.companies[0]).at(-1)
    expect(spread).toBeDefined()
    // NVDA FY2026: inventory +112.3% vs revenue +65.5% → spread ≈ +46.9pp
    expect(spread?.spreadPp).toBeCloseTo(46.9, 0)
    expect(spread?.spreadPp).toBeCloseTo((spread?.inventoryYoY ?? 0) - (spread?.revenueYoY ?? 0), 6)
  })

  it("classifies NVIDIA in the expansion quadrant on the latest print", () => {
    const reading = nvda ? cyclePhase(nvda) : null
    expect(reading?.phase).toBe("expansion")
    expect(reading?.profitYoY).toBeGreaterThan(0)
    expect(reading?.capexYoY).toBeGreaterThan(0)
  })


  it("treats Micron's 2023-to-2025 capex jump as a gap, not a growth rate", () => {
    const micron = data.companies.find((company) => company.id === "micron")
    expect(micron).toBeDefined()
    // micron capex: 2022 / 2023 / 2025 — fiscal 2024 is missing
    const yoy = computeYoy(micron ?? data.companies[0], "capex")
    expect(yoy.status).toBe("gap")
    // and the quadrant must drop the company rather than pair that cumulative
    // move with the one-year gross-profit recovery
    expect(micron ? cyclePhase(micron) : null).toBeNull()
    const pair = alignedYearPair(micron ?? data.companies[0], "grossProfit", "capex")
    expect(pair.status).not.toBe("ok")
  })

  it("keeps NVIDIA's adjacent pair readable and refuses a nonpositive base", () => {
    const yoy = computeYoy(nvda ?? data.companies[0], "grossProfit")
    expect(yoy.status).toBe("ok")
    const pair = alignedYearPair(nvda ?? data.companies[0], "grossProfit", "capex")
    expect(pair.status).toBe("ok")
    // synthetic: a negative base must never read as a signed growth rate
    const fake = JSON.parse(JSON.stringify(nvda)) as typeof nvda
    if (!fake) return
    const metric = fake.metrics.find((item) => item.id === "grossProfit")
    const points = metric?.points ?? []
    if (points.length >= 2) {
      points[points.length - 2].value = -100
      const result = computeYoy(fake, "grossProfit")
      expect(result.status).toBe("nonpositive-base")
    }
  })

  it("bridges device capex to WFE equipment revenue for a shared year", () => {
    const bridge = capexWfeBridge(data.companies, 2024)
    expect(bridge).not.toBeNull()
    expect(bridge?.equipmentCompanyCount).toBeGreaterThan(0)
    expect(bridge?.devicesCompanyCount).toBeGreaterThan(0)
    expect(bridge?.ratio).toBeGreaterThan(0)
    expect(bridge?.ratio).toBeCloseTo((bridge?.devicesCapexUsdMillion ?? 0) / (bridge?.equipmentRevenueUsdMillion ?? 1), 6)
  })
})

describe("deep-link keys for the five-layer desk", () => {
  it("parses the baseline view marker vw=3", () => {
    const parsed = parseShare("#l=zh&vw=3")
    expect(parsed.share.view).toBe("baseline")
    expect(serializeShare({ ...DEFAULT_SHARE, view: "baseline" })).toContain("vw=3")
    expect(serializeShare({ ...DEFAULT_SHARE, view: "five" })).not.toContain("vw=")
  })

  it("round-trips duel company ids", () => {
    const parsed = parseShare("#l=zh&dl=nvda&dr=tsmc")
    expect(parsed.share.duelLeft).toBe("nvda")
    expect(parsed.share.duelRight).toBe("tsmc")
    const serialized = serializeShare({ ...DEFAULT_SHARE, duelLeft: "nvda", duelRight: "tsmc" })
    expect(serialized).toContain("dl=nvda")
    expect(serialized).toContain("dr=tsmc")
    expect(parseShare("#" + serialized).share.duelLeft).toBe("nvda")
  })

  it("round-trips elasticity overrides and clamps them to 0..4", () => {
    const parsed = parseShare("#l=zh&eo=design:2.6,systems:0.3")
    expect(parsed.share.elasticity.design).toBeCloseTo(2.6, 6)
    expect(parsed.share.elasticity.systems).toBeCloseTo(0.3, 6)
    const serialized = serializeShare({ ...DEFAULT_SHARE, elasticity: { design: 2.6 } })
    expect(serialized).toContain("eo=design:2.6")
    const clamped = parseShare("#l=zh&eo=design:9.9,equipment:-2")
    expect(clamped.share.elasticity.design).toBe(4)
    expect(clamped.share.elasticity.equipment).toBe(0)
    // invalid segment keys are dropped
    const invalid = parseShare("#l=zh&eo=foo:1.5")
    expect(Object.keys(invalid.share.elasticity)).toHaveLength(0)
  })

  it("keeps V1 hash keys backward compatible", () => {
    const legacy = parseShare("#l=en&seg=materials&m=margin&ly=all&al=fis&sc=lvl&px=1&sk=-10&pk=late-capacity&cl=mid-cycle&cr=bullwhip")
    expect(legacy.share.segment).toBe("materials")
    expect(legacy.share.metric).toBe("grossMargin")
    expect(legacy.share.layer).toBe("all")
    expect(legacy.share.align).toBe("fiscal")
    expect(legacy.share.scale).toBe("level")
    expect(legacy.share.proxy).toBe(true)
    expect(legacy.share.shock).toBe(-10)
    expect(legacy.share.pack).toBe("late-capacity")
    expect(legacy.share.compareRight).toBe("bullwhip")
    expect(legacy.share.view).toBe("five")
  })
})
