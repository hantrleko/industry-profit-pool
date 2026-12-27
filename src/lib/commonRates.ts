import { equalRecord } from "../industry/contract.ts"
import { checkComparison } from "../industry/comparison.ts"
import scenarios from "../industry/us3-sensitivity.json"
import { comparePool,type Pool } from "./comparisonPool.ts"
import type { ChainFile } from "./types.ts"

// A reference only applies if every price, observation, period and non-discount input agrees.
// No local solver or interpolation is used in the industry desk.
export function commonRates(data:ChainFile,pool:Pool) {
  if (!pool.years) return []
  const a=pool.result.request
  return scenarios.flatMap(raw=>{
    const b=raw.request
    if (a.axis!==b.axis || a.date!==b.date || a.time!==b.time || a.version!==b.version || a.tape!==b.tape ||
      !equalRecord(a.members,b.members) || a.model!==b.model) return []
    const result=checkComparison(raw)
    const wacc=result.runs[0].input.wacc
    if (!result.runs.every((r,i)=>{
      const live=pool.priced[i].run
      return r.id===live.id && r.quoteOrigin===live.quoteOrigin && equalRecord(r.quote,live.quote) &&
        equalRecord(r.input,{...live.input,wacc})
    })) return []
    const {years}=comparePool(data,result)
    return [{result,wacc,total:years![5].total,shares:years![5].members.map(m=>m.share)}]
  })
}
