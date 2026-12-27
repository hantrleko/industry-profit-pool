import { commonRates } from "../lib/commonRates.ts"
import type { Pool } from "../lib/comparisonPool.ts"
import type { ChainFile } from "../lib/types.ts"
import { pct,usd,type Translate } from "../lib/impliedPool.ts"
import { saveText } from "../industry/comparison.ts"
import { Dot } from "./PoolChart.tsx"

export function CommonRates({pool,data,t}:{pool:Pool;data:ChainFile;t:Translate}) {
  const cases = commonRates(data,pool)
  if (!cases.length) return null
  return <details className="cp-details" data-testid="common-sensitivity">
    <summary>{t("统一 WACC 后，结果会怎样？","How do the results change at a common WACC?")}</summary>
    <p className="cp-footnote">{t("每格依次为前五年收入年增速和第五年毛利份额。只变折现率，报价、毛利率和其他假设保持原值。点击 WACC 可下载该情景的估值结果。","Each cell shows revenue CAGR and year 5 gross profit share. Only the discount rate changes. Select a WACC to download that scenario.")}</p>
    <div className="cp-common">
      <div><b>WACC</b>{pool.priced.map(({run})=><b key={run.id}><Dot id={run.id}/>{run.id.toUpperCase()}</b>)}
        <b>{t("毛利合计","Total GP")}</b></div>
      {cases.map(({result,wacc,total,shares})=><div key={result.resultId}>
        <button className="rs-link" title={t("下载估值 JSON","Download scenario JSON")} onClick={()=>saveText(JSON.stringify(result,null,2)+"\n",
          "US3-"+result.request.date+"-WACC-"+(100*wacc).toFixed(1)+".json")}>{pct(wacc)} ↓</button>
        {result.runs.map((r,i)=><span key={r.id}><b>{pct(r.growth)}</b> <i>/</i> {pct(shares[i])}</span>)}
        <span>{usd(total)}</span>
      </div>)}
    </div>
    <p className="cp-footnote">{t("这些情景由估值台逐一求解和代回。毛利单位为百万美元。","Each scenario was solved and repriced in valuation. Gross profit in USD million.")}</p>
  </details>
}
