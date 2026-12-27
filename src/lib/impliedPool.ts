import {
  checkResult, ensure, facts, issuer, newYork, resolveCohort, type Annual, type Selection, type StudyResult,
} from "../industry/contract.ts"
import type { ChainFile, Company } from "./types.ts"

export const usd = (amount: number) => amount.toLocaleString("en-US", {maximumFractionDigits: 0})
export const pct = (ratio: number, precision = 2) => (ratio * 100).toFixed(precision) + "%"
export const delta = (ratio: number) => (ratio >= 0 ? "+" : "−") + Math.abs(ratio * 100).toFixed(2)
export type Translate = (zh: string, en: string) => string
export const labels = (locale: string): Translate => (zh, en) => locale === "en" ? en : zh

function periodPoint(company: Company, key: string, axis: number) {
  const measures = company.metrics.filter(m => m.id === key)
  if (measures.length !== 1 || measures[0].unit !== "usd_m") return null
  const points = measures[0].points.filter(p => p.axisYear === axis)
  const p = points[0]
  return points.length === 1 && (p.kind === "reported" || p.kind === "derived") &&
    Number.isFinite(p.value) && p.source ? p : null
}

function alignmentProblem(data: ChainFile, row: Annual) {
  const registered = facts.issuers.find(x => x.id === row.id)
  const companies = data.companies.filter(c => c.id === row.id)
  const company = companies[0]
  if (!registered || row.cik !== registered.cik || companies.length !== 1 || company.ticker !== registered.ticker ||
      company.segment !== "design" || company.poolBasis !== "grossProfit") return "issuer"
  if (row.gaps.length || row.grossProfit !== row.revenue - row.cost || row.grossProfit <= 0 || row.revenue <= 0) return "grossProfit"
  for (const metric of ["revenue","grossProfit","inventory","capex"] as const) {
    const point = periodPoint(company,metric,row.axis)
    if (!point || point.fiscalYear !== row.fy || point.periodEnd !== row.end || point.value !== row[metric]) return metric
  }
  return null
}

export function availability(row: Annual) {
  // Each source must be public. Distinguish a verified time from a filing date alone.
  const latest = [row,...row.sources].map(r => {
    const stamp = r.acceptedAt && newYork(Date.parse(r.acceptedAt))
    if (!stamp || stamp.slice(0,10) !== r.filed) {
      const later = stamp && stamp.slice(0,10) > r.filed ? stamp.slice(0,10) : r.filed
      return new Date(Date.parse(later) + 86400000).toISOString().slice(0,10) + " 00:00:00"
    }
    return stamp.replace("T"," ")
  }).sort()
  return latest[latest.length - 1]
}

export function auditCohort(data: ChainFile, selection: Selection) {
  ensure(data.meta.snapshotId === facts.pack && data.meta.digest === facts.poolDigest,
    "利润池数据包与估值底稿不匹配 / Data versions differ")
  const { rows } = resolveCohort(selection)
  const members = facts.members.map(id => {
    const row = rows.find(r => r.id === id)
    const problem = row ? alignmentProblem(data,row) : "unavailable"
    const first = facts.rows.find(r => r.id === id && r.axis === selection.axis)
    return { id, row: problem ? null : row, problem, first: first && availability(first) }
  })
  const complete = members.length === 3 && members.every(m => !!m.row)
  const target = members.find(m => m.id === issuer)?.row
  const total = complete ? members.reduce((sum,m) => sum + m.row!.grossProfit,0) : null
  const peers = total && target ? total - target.grossProfit : null
  return { members, complete, target, total, peers, share: total && target ? target.grossProfit / total : null }
}
export type Audit = ReturnType<typeof auditCohort>

export function impliedPool(data: ChainFile, raw: StudyResult, peerGrowth: number) {
  const result = checkResult(raw)
  const cohort = auditCohort(data,result.request)
  const { target, peers, share } = cohort
  ensure(target, "英伟达基期与利润池不匹配 / NVDA annual mismatch")
  ensure(peers && peers > 0 && share && share < 1, "同行样本不完整，暂停计算占比 / Full cohort required")
  ensure(Number.isFinite(peerGrowth) && peerGrowth >= 0 && peerGrowth <= .35, "同行增速限 0–35% / Peer growth must be in 0–35%")
  const base = { year: 0, revenue: target.revenue, grossProfit: target.grossProfit }
  const path = [base,...result.path].map(point => {
    const peerProfit = peers * (1 + peerGrowth) ** point.year
    const total = point.grossProfit + peerProfit
    return { ...point, peerProfit, total, share: point.grossProfit / total }
  })
  const end = path[5]
  // Base reported margin can differ from target margin. The critical rate concerns GP, not revenue.
  const threshold = (end.grossProfit / base.grossProfit) ** (1 / 5) - 1
  return { cohort, path, start:path[0], end, peerGrowth, threshold, difference:end.share - share }
}
export type Projection = ReturnType<typeof impliedPool>

// Descriptive historical panel only. QCOM lacks the pinned point-in-time filing evidence used above.
export function designChange(data: ChainFile, axis: number) {
  const ids = ["nvda","amd","avgo","qcom"]
  const design = data.companies.filter(c => c.segment === "design")
  if (design.length !== ids.length) return null
  const pairs = []
  for (const id of ids) {
    const company = design.find(c => c.id === id)
    if (!company || company.poolBasis !== "grossProfit") return null
    const from = periodPoint(company,"grossProfit",axis - 1)
    const to = periodPoint(company,"grossProfit",axis)
    if (!from || !to) return null
    pairs.push({id, before:from.value, after:to.value, increase:to.value - from.value})
  }
  const before = pairs.reduce((sum,c) => sum + c.before,0)
  const after = pairs.reduce((sum,c) => sum + c.after,0)
  if (before <= 0 || after <= 0) return null
  const increase = after - before
  return { before, after, increase, rows: pairs.map(p => ({
    ...p, share:p.after / after, prior:p.before / before, change:p.after / after - p.before / before,
    contribution: increase > 0 ? p.increase / increase : null,
  })).sort((a,b) => b.increase - a.increase) }
}
