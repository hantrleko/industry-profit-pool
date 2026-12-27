import { checkComparison, tickers, type Comparison, type PricedMember, type Ticker } from "../industry/comparison.ts"
import { allocate } from "../rolling/allocation.ts"
import { ensure } from "../industry/contract.ts"
import { auditCohort } from "./impliedPool.ts"
import type { ChainFile } from "./types.ts"

export type SharePoint = {year:number; total:number; members:{id:Ticker; revenue:number; grossProfit:number; share:number}[]}

export function comparePool(data: ChainFile, result: Comparison) {
  const {request,runs} = checkComparison(result)
  const audit = auditCohort(data,request)
  const priced = runs.map(run=>{
    const row = audit.members.find(entry=>entry.id===run.id)?.row
    ensure(row && row.baselineId===run.baselineId,"公司或年报与底稿不符 / Annual does not match the pool")
    const equity = run.price*run.basis.shares
    const ev = equity+run.basis.netDebt
    return {run,row,equity,ev,evSales:ev/row.revenue,evGross:ev/row.grossProfit,baseShare:audit.total?row.grossProfit/audit.total:null,
      grossCagr:(run.path[4].grossProfit/row.grossProfit)**.2-1}
  })
  let years:SharePoint[]|null = null
  // No extrapolation for missing members. All paths use the same relative horizon and the same full denominator.
  if (audit.complete && priced.length===tickers.length) {
    years = allocate(runs, audit.total ?? undefined)
  }
  return {audit,priced,years,result}
}
export type Pool = ReturnType<typeof comparePool>

export function peerScenario(pool:Pool,run:PricedMember,peerGrowth:number) {
  ensure(pool.priced.length===1 && pool.priced[0].run===run)
  ensure(Number.isFinite(peerGrowth) && peerGrowth>=0 && peerGrowth<=.35)
  if (!pool.audit.total) return null
  const base = run.basis.grossProfit
  const peers = pool.audit.total-base
  ensure(peers>0)
  return [{year:0,grossProfit:base},...run.path].map(p=>{
    const peerGross = peers*(1+peerGrowth)**p.year
    return {...p,peerGross,total:p.grossProfit+peerGross,share:p.grossProfit/(p.grossProfit+peerGross)}
  })
}

export function biggestMove(years:SharePoint[]) {
  const changes = years[0].members.map((m,i)=>({
    id:m.id,delta:years[5].members[i].share-m.share,start:m.share,end:years[5].members[i].share,
  }))
  return changes.sort((a,b)=>b.delta-a.delta)[0]
}
