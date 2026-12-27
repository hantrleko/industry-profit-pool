import { cutoff,ensure,near,type Selection } from "../industry/contract.ts"
import { auditCohort } from "./impliedPool.ts"
import type { Pool } from "./comparisonPool.ts"
import type { ChainFile } from "./types.ts"

// A separate, opt-in information set, with no write access to the historic result or forecast ledger.
export const reviewAsOf: Selection = {axis:2025,date:"2026-02-26",time:"16:00"}
export function annualReview(data:ChainFile,pool:Pool,asOf:Selection=reviewAsOf) {
  const {request:req}=pool.result
  if (!pool.years || req.axis+1!==asOf.axis || cutoff(asOf)<=cutoff(req)) return null
  const reported=auditCohort(data,asOf)
  if (!reported.complete || !reported.total) return null
  const total=reported.total
  const first=pool.years[1]
  const items=pool.priced.map(({run,row},i)=>{
    const actual=reported.members.find(m=>m.id===run.id)?.row
    ensure(actual && actual.fy===row.fy+1 && actual.id===first.members[i].id &&
      Date.parse(actual.start)===Date.parse(row.end)+86400000 && actual.sources.length>0)
    const model=first.members[i]
    const actualMargin=actual.grossProfit/actual.revenue
    const actualShare=actual.grossProfit/total
    const salesEffect=(actual.revenue-model.revenue)*run.input.targetGrossMargin
    const marginEffect=actual.revenue*(actualMargin-run.input.targetGrossMargin)
    const gpGap=actual.grossProfit-model.grossProfit
    ensure(near(salesEffect+marginEffect,gpGap))
    return {id:run.id,model,actual,actualMargin,actualShare,gpGap,salesEffect,marginEffect,
      targetMargin:run.input.targetGrossMargin,delta:actualShare-model.share}
  })
  ensure(near(items.reduce((s,m)=>s+m.actualShare,0),1))
  return {items,asOf,total,modelTotal:first.total,gap:total-first.total,resultId:pool.result.resultId,original:req}
}
export function annualCheckCSV(report:NonNullable<ReturnType<typeof annualReview>>) {
  const header = ["result_id","original_date_ET","review_date_ET","review_cutoff_ET","ticker","FY","end","filed",
    "model_revenue_usdm","actual_revenue_usdm","target_gm","actual_gm","model_gp_usdm","actual_gp_usdm",
    "model_pool_usdm","actual_pool_usdm","model_share","actual_share","share_gap_pp","gp_gap_usdm",
    "revenue_component_usdm","margin_component_usdm","reported_baseline","source","scored_forecast"]
  const rows=report.items.map(({id,model,actual,actualMargin,targetMargin,actualShare,delta,gpGap,salesEffect,marginEffect})=>
    [report.resultId,report.original.date,report.asOf.date,report.asOf.time,id.toUpperCase(),actual.fy,actual.end,actual.filed,
      model.revenue,actual.revenue,targetMargin,actualMargin,model.grossProfit,actual.grossProfit,
      report.modelTotal,report.total,model.share,actualShare,delta*100,gpGap,salesEffect,marginEffect,actual.baselineId,
      actual.sources[0].url,"NO"].join(","))
  return [header.join(","),...rows].join("\r\n")+"\r\n"
}
