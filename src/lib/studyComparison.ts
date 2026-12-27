import type { Study } from "../industry/comparisonCases.ts"
import { equalRecord } from "../industry/contract.ts"
import { pct,type Translate } from "./impliedPool.ts"

// Show rates in the same ticker order as the adjacent company names.
export function assumptionLabel({result,peerGrowth}:Study,t:Translate) {
  const {runs} = result
  const rates = runs.map(r=>r.input.wacc)
  const common = runs.length>1 && new Set(rates).size===1
  const wacc = common ? t("统一 WACC ","Common WACC ")+pct(rates[0]) : "WACC "+rates.map(n=>pct(n)).join(" / ")
  const label = [wacc,t("收入年增 ","CAGR ")+runs.map(r=>pct(r.growth)).join(" / ")]
  if (runs.length===1 && result.request.members.length===3) label.push(t("同行毛利年增 ","Peer GP CAGR ")+pct(peerGrowth))
  return label.join(" · ")
}

export function comparableStudy(active:Study,saved:Study) {
  const {result:now} = active
  const {result:then} = saved
  const a = now.request,b = then.request
  // A single DCF can be tested against many different peer paths. A new note alone
  // does not create a new set of assumptions.
  const peerChanged = now.runs.length===1 && active.peerGrowth!==saved.peerGrowth
  return (peerChanged || now.resultId!==then.resultId) &&
    a.date===b.date && a.time===b.time && a.axis===b.axis && a.model===b.model &&
    equalRecord(a.members,b.members) &&
    equalRecord(now.runs.map(r=>[r.id,r.quote]),then.runs.map(r=>[r.id,r.quote]))
}
