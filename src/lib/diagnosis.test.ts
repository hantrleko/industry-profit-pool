import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { computeDiagnosis } from "./diagnosis.ts"
import { profitPoolMigration, profitPoolMigrationConstant, companyInView } from "./cycle-analytics.ts"
import { parseChain } from "./parse.ts"

const data = parseChain(JSON.parse(readFileSync(resolve("public/data/semiconductor.json"), "utf8")))

describe("diagnosis readouts", () => {
  it("reproduces the pool leader share from constant-coverage migration", () => {
    const diagnosis = computeDiagnosis(data, "five")
    expect(diagnosis.poolLeader).not.toBeNull()
    const leader = diagnosis.poolLeader
    if (!leader) return
    const companies = data.companies.filter((company) => companyInView(company, "five"))
    const migration = profitPoolMigrationConstant(companies, "grossProfit", leader.yearThen, leader.yearNow)
    expect(migration).not.toBeNull()
    if (!migration) return
    const top = migration.rowsB.reduce((best, row) => (row.share > best.share ? row : best), migration.rowsB[0])
    expect(leader.segment).toBe(top.segment)
    expect(leader.shareNow).toBeCloseTo(top.share, 8)
    // the comparison uses the two most recent gross years on constant coverage
    expect(leader.yearThen).toBeLessThan(leader.yearNow)
    expect(leader.companyCount).toBe(migration.companyCount)
    const baseRow = migration.rowsA.find((row) => row.segment === leader.segment)
    expect(baseRow).toBeDefined()
    expect(leader.shareThen).toBeCloseTo(baseRow?.share ?? -1, 8)
    expect(leader.deltaPp).toBeCloseTo((leader.shareNow - leader.shareThen) * 100, 8)
  })

  it("keeps coverage shifts out of cross-year migration shares", () => {
    // The systems layer has no gross-profit reporter in 2022 at all, so any
    // constant-coverage pair ending in a later year must compute both endpoints
    // over the same companies — membership is identical across the two years.
    const companies = data.companies.filter((company) => companyInView(company, "five"))
    const migration = profitPoolMigrationConstant(companies, "grossProfit", 2024, 2025)
    expect(migration).not.toBeNull()
    if (!migration) return
    const countA = migration.rowsA.reduce((sum, row) => sum + row.companyCount, 0)
    const countB = migration.rowsB.reduce((sum, row) => sum + row.companyCount, 0)
    expect(countA).toBe(migration.companyCount)
    expect(countB).toBe(migration.companyCount)
    // every layer present in one year of the pair is present in the other —
    // a layer cannot appear or disappear inside a constant-coverage comparison
    expect(migration.rowsA.map((row) => row.segment).sort()).toEqual(
      migration.rowsB.map((row) => row.segment).sort(),
    )
    // and the 2022 coverage gap is real: systems contributes nothing that year
    const rows2022 = profitPoolMigration(companies, "grossProfit", 2022) ?? []
    expect(rows2022.find((row) => row.segment === "systems")).toBeUndefined()
  })

  it("counts every quadrant-readable company exactly once", () => {
    const diagnosis = computeDiagnosis(data, "five")
    const q = diagnosis.quadrants
    expect(q.expansion + q.recovery + q.overhang + q.clearing).toBe(diagnosis.quadrantTotal)
    expect(diagnosis.quadrantTotal).toBeGreaterThan(0)
    expect(diagnosis.quadrantTotal).toBeLessThanOrEqual(data.companies.length)
  })

  it("drops the capex-to-WFE bridge in the three-layer baseline", () => {
    expect(computeDiagnosis(data, "five").bridge).not.toBeNull()
    expect(computeDiagnosis(data, "baseline").bridge).toBeNull()
  })

  it("excludes equipment and design companies from the baseline quadrant counts", () => {
    const five = computeDiagnosis(data, "five")
    const baseline = computeDiagnosis(data, "baseline")
    expect(baseline.quadrantTotal).toBeLessThanOrEqual(five.quadrantTotal)
  })

  it("reports the widest inventory scissors with a signed pp value", () => {
    const diagnosis = computeDiagnosis(data, "five")
    expect(diagnosis.maxSpread).not.toBeNull()
    expect(Number.isFinite(diagnosis.maxSpread?.spreadPp)).toBe(true)
    expect(diagnosis.maxSpread?.fiscalLabel).toBeTruthy()
  })
})
