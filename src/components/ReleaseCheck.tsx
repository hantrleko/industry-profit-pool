import { annualCheckCSV,annualReview } from "../lib/annualReview.ts"
import type { ChainFile } from "../lib/types.ts"
import { saveText } from "../industry/comparison.ts"
import release from "../industry/release-check.json"
import type { Pool } from "../lib/comparisonPool.ts"
import { delta,pct,usd,type Translate } from "../lib/impliedPool.ts"
import { Dot } from "./PoolChart.tsx"

export default function ReleaseCheck({pool,t,data}:{pool:Pool;t:Translate;data:ChainFile}) {
  const r = pool.result.request
  if (release.axis!==r.axis || release.date!==r.date) return null
  const check=annualReview(data,pool)
  const signed=(n:number)=>(n>0?"+":"")+usd(n)
  return <div className="cp-post" data-testid="later-releases">
    {check&&<div className="cp-review-annual" data-testid="year-one-check">
      <div className="rs-section-title">
        <h3>{t("模型第一年与后续年报","Model year 1 vs. the next annuals")}</h3>
        <button className="btn" onClick={()=>saveText("\ufeff"+annualCheckCSV(check),"US3-year-1-check-"+check.resultId.slice(0,8)+".csv","text/csv")}>
          {t("复核 CSV","Review CSV")}</button>
      </div>
      <p>{t("单独复核时点","Separate review cutoff")}　{check.asOf.date} {check.asOf.time} ET　·　{t("百万美元","USD million")}</p>
      <p>{t("三家毛利合计，模型","Combined GP, model")} <b>{usd(check.modelTotal)}</b>　·　{t("年报","Reported")} <b>{usd(check.total)}</b>　·　Δ {signed(check.gap)}</p>
      <table className="cp-pair"><thead><tr><th>{t("公司","Issuer")}</th><th>{t("模型份额","Model")}</th>
        <th>{t("年报份额","Actual")}</th><th>{t("偏差","Gap")}</th></tr></thead>
        <tbody>{check.items.map(m=><tr key={m.id}><th><a href={m.actual.sources[0].url} target="_blank" rel="noreferrer">
          {m.id.toUpperCase()} ↗</a></th><td>{pct(m.model.share)}</td><td>{pct(m.actualShare)}</td><td>{delta(m.delta)} pp</td></tr>)}</tbody>
      </table>
      <details><summary>{t("毛利偏差来自收入还是毛利率？","Decompose the gross profit gap")}</summary>
        <p>{t("收入差乘目标毛利率，再加实际收入乘毛利率差。两项合计等于年报毛利减模型毛利。","Multiply the revenue gap by the target margin, then add actual revenue times the margin gap.")}</p>
        <div className="cp-evidence cp-decomp">{check.items.map(m=><div key={m.id}>
          <h4><Dot id={m.id}/>{m.id.toUpperCase()} · FY{m.actual.fy} · {m.actual.end}</h4>
          <p>{t("模型 → 年报","Model → Reported")}</p>
          <dl>
            <dt>{t("收入","Sales")}</dt><dd>{usd(m.model.revenue)} → {usd(m.actual.revenue)}</dd>
            <dt>{t("毛利率","Margin")}</dt><dd>{pct(m.targetMargin)} → {pct(m.actualMargin)}</dd>
            <dt>{t("毛利","GP")}</dt><dd>{usd(m.model.grossProfit)} → {usd(m.actual.grossProfit)}</dd>
          </dl>
          <dl>
            <dt>{t("收入影响","Sales effect")}</dt><dd>{signed(m.salesEffect)}</dd>
            <dt>{t("毛利率影响","Margin effect")}</dt><dd>{signed(m.marginEffect)}</dd>
            <dt>{t("毛利差额","GP gap")}</dt><dd><b>{signed(m.gpGap)}</b></dd>
          </dl>
        </div>)}</div>
        <p>{t("金额按项取整，精确结果见复核 CSV。","Amounts rounded separately. See review CSV for unrounded values.")}</p>
      </details>
      <p>{t("研究时三家下一财年均已开始。按完整财年对照，只检验路径第一步，不计前瞻成绩。","All three next fiscal years had started by the cutoff. The comparison uses full years and carries no forecast score.")}</p>
    </div>}
    <h3>{t("事后数据 · 首次季度业绩公告","Hindsight · next quarterly earnings")}</h3>
    <div className="cp-evidence">{pool.priced.map(({run})=>{
      const q = release.releases.find(r=>r.id===run.id)!
      const margin = q.grossProfit/q.revenue
      return <div key={q.id}><h4><Dot id={run.id}/>{run.id.toUpperCase()}　·　{q.period}</h4>
        <p>{t("期末","Period end")} {q.end}</p>
        <a href={q.url} target="_blank" rel="noreferrer">{t("公告","Released")} {q.released} ↗</a>
        <p>{t("毛利 ÷ 收入","GP / revenue")}　{usd(q.grossProfit)} ÷ {usd(q.revenue)}</p>
        <p><b>{pct(margin)}</b>　{t("相对假设","vs assumed")} {pct(run.input.targetGrossMargin)}　·　{delta(margin-run.input.targetGrossMargin)} pp</p>
      </div>
    })}</div>
    <p>{t("单位为百万美元。以 GAAP 原数计算。不同季度不拼成同一期利润池。博通季末早于研究日，披露晚于研究日。英伟达当季包含 H20 存货和采购义务相关费用。","USD million. GAAP figures, kept separate by quarter. Broadcom’s quarter ended before the cutoff and was published later. NVIDIA recorded H20 inventory and purchase obligation charges.")}</p>
    <p>{t("单季偏差用于检查假设，不能据此认定五年路径成立或失效。","A single quarter cannot settle a five-year growth thesis.")}</p>
  </div>
}
