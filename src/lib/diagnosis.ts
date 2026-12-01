import {
  capexWfeBridge,
  companyInView,
  cyclePhase,
  inventoryRevenueSpread,
  poolYears,
  profitPoolMigration,
  profitPoolMigrationConstant,
  type CapexWfeBridge,
  type CyclePhase,
  type ViewMode,
} from "./cycle-analytics.ts"
import type { ChainFile, Company, SegmentId } from "./types.ts"

/**
 * Mechanical first-screen readouts. Every line is computed straight from the
 * panel with the same rules as the charts — no interpretation, no judgment.
 * The gross-profit pool anchors the migration lines; coverage of the operating
 * pool stays in the charts.
 */

export interface PoolLeaderReading {
  segment: SegmentId
  yearNow: number
  yearThen: number
  shareNow: number
  shareThen: number
  /** shareNow - shareThen in percentage points, constant coverage. */
  deltaPp: number
  /** Companies with pool data in both years — the comparison's coverage. */
  companyCount: number
}

export interface QuadrantCounts {
  expansion: number
  recovery: number
  overhang: number
  clearing: number
}

export interface SpreadReading {
  company: Company
  spreadPp: number
  fiscalLabel: string
}

export interface Diagnosis {
  poolLeader: PoolLeaderReading | null
  quadrants: QuadrantCounts
  quadrantTotal: number
  bridge: CapexWfeBridge | null
  maxSpread: SpreadReading | null
}

export function computeDiagnosis(data: ChainFile, view: ViewMode): Diagnosis {
  const companies = data.companies.filter((company) => companyInView(company, view))

  let poolLeader: PoolLeaderReading | null = null
  // poolYears covers both bases; the migration lines are gross-only, so the
  // endpoints must be years where the gross pool actually has entries.
  // Cross-year comparisons run on constant coverage: pool membership changes
  // across years (a layer missing in one year is a coverage gap, not a zero),
  // so both endpoints are computed over the companies present in both years.
  const grossYears = poolYears(companies).filter(
    (year) => profitPoolMigration(companies, "grossProfit", year) !== null,
  )
  const yearNow = grossYears.at(-1)
  const yearThen = grossYears.length > 1 ? grossYears.at(-2) : undefined
  if (yearNow !== undefined && yearThen !== undefined) {
    const migration = profitPoolMigrationConstant(companies, "grossProfit", yearThen, yearNow)
    if (migration) {
      const now = new Map<SegmentId, number>()
      for (const row of migration.rowsB) now.set(row.segment, row.share)
      const then = new Map<SegmentId, number>()
      for (const row of migration.rowsA) then.set(row.segment, row.share)
      let leader: SegmentId | null = null
      let leaderShare = -1
      for (const [segment, share] of now) {
        if (share > leaderShare) {
          leaderShare = share
          leader = segment
        }
      }
      const shareThen = leader === null ? undefined : then.get(leader)
      if (leader !== null && shareThen !== undefined) {
        poolLeader = {
          segment: leader,
          yearNow,
          yearThen,
          shareNow: leaderShare,
          shareThen,
          deltaPp: (leaderShare - shareThen) * 100,
          companyCount: migration.companyCount,
        }
      }
    }
  }

  const quadrants: QuadrantCounts = { expansion: 0, recovery: 0, overhang: 0, clearing: 0 }
  let quadrantTotal = 0
  for (const company of companies) {
    const reading = cyclePhase(company)
    if (!reading) continue
    quadrants[reading.phase as CyclePhase] += 1
    quadrantTotal += 1
  }

  // The capex-to-WFE bridge needs the equipment layer; it stays out of the
  // three-layer baseline, where equipment is not on the table at all.
  const bridge = yearNow === undefined || view !== "five" ? null : capexWfeBridge(data.companies, yearNow)

  let maxSpread: SpreadReading | null = null
  for (const company of companies) {
    const latest = inventoryRevenueSpread(company).at(-1)
    if (!latest) continue
    if (maxSpread === null || Math.abs(latest.spreadPp) > Math.abs(maxSpread.spreadPp)) {
      maxSpread = { company, spreadPp: latest.spreadPp, fiscalLabel: latest.fiscalLabel }
    }
  }

  return { poolLeader, quadrants, quadrantTotal, bridge, maxSpread }
}
