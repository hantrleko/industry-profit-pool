import { quoteSource } from "../industry/quoteSource.ts"
import { useState } from "react"
import { useLocale } from "../i18n/use-t.ts"
import { batchFor,quotesFor,tickers,type Focus } from "../industry/comparison.ts"
import { example,newYork,type Selection } from "../industry/contract.ts"
import { launchBatch } from "../industry/batchSession.ts"
import { pointForPage,type ReturnPoint } from "../industry/session.ts"
import { auditCohort,labels,type Audit } from "../lib/impliedPool.ts"
import type { ChainFile } from "../lib/types.ts"
import { EvidenceTable } from "./ResearchSetup.tsx"
import "../industry/comparison.css"

export function ComparisonSetup({data,initial=example,target="all",resume,drawer=false}:{
  data:ChainFile;initial?:Selection;target?:Focus;resume?:ReturnPoint;drawer?:boolean
}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const [selection,set] = useState(initial)
  const [focus,pick] = useState<Focus>(target)
  const [error,notify] = useState("")
  const ids = focus==="all"?tickers:[focus]
  let audit:Audit|undefined
  let issue=""
  try { audit=auditCohort(data,selection) }
  catch(e) { issue=e instanceof Error?e.message:t("核对研究时间","Check cutoff") }
  const matches = audit?.members.filter(m=>ids.some(id=>id===m.id)) ?? []
  const canLaunch = matches.some(m=>m.row) && !matches.some(m=>m.problem && m.problem!=="unavailable" && m.problem!=="grossProfit")
  const missing = matches.filter(m=>!m.row)
  const offers = ids.map(id=>({id,quote:audit?quotesFor(selection,id)[0]:undefined}))
  const count = offers.filter(q=>q.quote).length
  function launch() {
    try {
      if (canLaunch) launchBatch(batchFor(selection,crypto.randomUUID(),locale,focus),resume??pointForPage())
    } catch(e) { notify(e instanceof Error?e.message:t("打不开估值台","Cannot open valuation")) }
  }
  return <section className={"rs-setup cp-setup"+(drawer?" rs-drawer cp-compact":"")}>
    <div className="cp-selector">
      <div className="rs-section-title"><h3>{t("研究时点","Research cutoff")}</h3>
        <button type="button" className="rs-link" onClick={()=>set(example)}>{t("使用示例日","Use sample date")}</button></div>
      <div className="rs-fields">
        <label>{t("对齐年","Cohort year")}
          <select value={selection.axis} onChange={e=>set({...selection,axis:Number(e.target.value)})}>
            {[2023,2024,2025].map(y=><option key={y}>{y}</option>)}
          </select></label>
        <label>{t("研究日","Research date")}
          <input type="date" value={selection.date} onChange={e=>set({...selection,date:e.target.value})}/></label>
        <label>{t("美东时间","US Eastern")}
          <input type="time" value={selection.time} onChange={e=>set({...selection,time:e.target.value})}/></label>
      </div>
      <div className="cp-picks" role="group" aria-label={t("估值范围","Valuation scope")}>
        {(["all",...tickers] as const).map(id=><button type="button" key={id} aria-pressed={focus===id} onClick={()=>pick(id)}>
          {id==="all"?t("三家同日","All three"):id.toUpperCase()}</button>)}
      </div>
      {issue && <p className="rs-alert" role="alert">{issue}</p>}
      {audit && <>
        <div className="cp-prices">
          {offers.map(({id,quote})=><div key={id}><b>{id.toUpperCase()}</b>{quote?
            <a href={quoteSource(quote.sourceUrl)} rel="noreferrer" target="_blank">${quote.price.toFixed(2)} · {newYork(Date.parse(quote.observedAt)).slice(11,16)} ET ↗</a>:
            <span>{t("缺同日报价","No quote")}</span>}</div>)}
        </div>
        {count<ids.length && <p className="rs-alert">{t("可在估值台补充历史 CSV。没有对应报价的公司将不参与反解。","Supply a CSV in valuation. An unpriced company cannot be solved.")}</p>}
        {missing.length>0 && <p className="rs-alert">{t("年报不可用","Annual unavailable")} · {missing.map(m=>m.id.toUpperCase()).join(", ")}</p>}
      </>}
      <button type="button" className="btn btn-copper rs-go press" disabled={!canLaunch} onClick={launch} data-testid="run-valuation">
        {focus==="all"?t("到估值台比较三家","Compare all in valuation"):t("到估值台反解 ","Solve in valuation · ")+focus.toUpperCase()} →
      </button>
      {error && <p className="rs-alert" role="alert">{error}</p>}
      <p className="rs-note">{focus==="all"?t("仅当三家都在同一时刻有解时生成联合份额。","Joint shares require three solutions at the same instant."):
        t("仅需目标报价，同行毛利增长由你设定。","Only the selected stock needs a quote. You set peer growth.")}</p>
    </div>
    <div className="cp-filings">
      <div className="rs-section-title"><h3>{t("已公开的合并年报","Published annuals")}</h3>
        <span>{t("毛利 · 百万美元","GP · USD million")}</span></div>
      {audit && <EvidenceTable audit={audit} selection={selection} compact={drawer}/>}
      <p className="rs-note">{t("按模型相对年份比较。各公司财年期末不同，博通含 VMware 业务。高通留在原四家历史图中。","Fiscal dates differ. Broadcom includes VMware. QCOM remains in the original four-company history.")}</p>
    </div>
  </section>
}
