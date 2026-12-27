import { modelKeys, type Rates } from "../industry/contract.ts"
import { delta, pct, type Translate } from "../lib/impliedPool.ts"
import { Dot } from "./PoolChart.tsx"
import type { Pool } from "../lib/comparisonPool.ts"

function changes(a:Rates,b:Rates,t:Translate) {
  const label:Record<keyof Rates,string> = {
    wacc:"WACC", targetGrossMargin:t("目标毛利率","Target GM"),
    volumeGrowthYears6to10:t("第 6–10 年增速","Growth Y6–10"),
    terminalGrowthRate:t("永续增长","Terminal growth"), terminalRoic:t("永续 ROIC","Terminal ROIC"),
    taxRate:t("税率","Tax"), rdRatioOfRevenue:t("研发 / 收入","R&D / sales"),
    sgaRatioOfRevenue:t("销售管理费用 / 收入","SG&A / sales"),
    capexRatioOfRevenue:t("资本开支 / 收入","Capex / sales"),
    deltaNwcRatioOfRevenue:t("营运资本增量比率","Change in NWC ratio"),
    depreciationRatioOfRevenue:t("折旧 / 收入","D&A / sales"), elapsedYears:t("已过年度比例","Elapsed year"),
  }
  return modelKeys.filter(k=>a[k]!==b[k]).map(k=>{
    const precision = pct(a[k])===pct(b[k]) ? 4 : 2
    return <span key={k}>{label[k]} {pct(a[k],precision)} → {pct(b[k],precision)}</span>
  })
}

export function AssumptionChanges({prior,active,t}:{prior:Pool;active:Pool;t:Translate}) {
  return <div className="cp-diff">
    <div className="cp-diff-head">
      <span>{t("公司","Issuer")}</span><span>{t("变化的假设","Inputs changed")}</span>
      <span>{t("前五年收入年增","CAGR Y1–5")}</span>
      {active.years&&<span>{t("第五年毛利份额","Year 5 GP share")}</span>}
    </div>
    {prior.priced.map(({run:p},i)=>{
      const v=active.priced[i].run
      const fields=changes(p.input,v.input,t)
      const from=prior.years?.[5].members[i].share
      const to=active.years?.[5].members[i].share
      return <div key={p.id}>
        <b><Dot id={p.id}/>{p.id.toUpperCase()}</b>
        <div><small>{t("变化的假设","Inputs changed")}</small>
          <div>{fields.length?fields:t("估值假设不变","Same inputs")}</div></div>
        <div><small>{t("收入年增","CAGR")}</small><span>{pct(p.growth)} → {pct(v.growth)}</span></div>
        {from!==undefined&&to!==undefined&&<div><small>{t("第五年份额","Y5 share")}</small>
          <span>{pct(from)} → {pct(to)} ({delta(to-from)} pp)</span></div>}
      </div>
    })}
  </div>
}
