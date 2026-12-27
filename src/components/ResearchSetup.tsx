import { batchFor } from "../industry/comparison.ts"
import { launchBatch } from "../industry/batchSession.ts"
import { useState } from "react"
import { useLocale } from "../i18n/use-t.ts"
import { example, facts, requestFor, type Selection } from "../industry/contract.ts"
import { launchStudy, pointForPage, type ReturnPoint, type YearChoice } from "../industry/session.ts"
import { auditCohort, availability, labels, pct, usd, type Audit } from "../lib/impliedPool.ts"
import type { ChainFile } from "../lib/types.ts"
import "../industry/research.css"

export function EvidenceTable({audit, selection, compact = false}: {audit: Audit; selection: Selection; compact?: boolean}) {
  const {locale} = useLocale()
  const t = labels(locale)
  return <div className={compact ? "rs-sources rs-compact" : "rs-sources"}>
    <div className="rs-row rs-row-head">
      <span>{t("公司 · 财年","Issuer · FY")}</span>
      <span>{t("期末","Period end")}</span>
      <span>{t("毛利","Gross profit")}</span>
      {!compact && <span>{t("占比","Share")}</span>}
    </div>
    {audit.members.map(({id,row,problem,first}) => <div className="rs-source" key={id}>
      {row ? <>
        <div className="rs-row">
          <strong>{id.toUpperCase()} · FY{row.fy}</strong>
          <span>{row.end}</span>
          <b>{usd(row.grossProfit)}</b>
          {!compact && <span>{audit.total ? pct(row.grossProfit / audit.total) : "—"}</span>}
        </div>
        <details>
          <summary>{t("可用时间","Available")}　{availability(row)} ET</summary>
          <p>CIK {row.cik}　·　{row.start} — {row.end}</p>
          <p>{t("收入减成本","Revenue less cost")}　{usd(row.revenue)} − {usd(row.cost)} = {usd(row.grossProfit)}</p>
          <p>{t("存货","Inventory")} {row.inventory == null ? "—" : usd(row.inventory)}　·　{t("资本开支","Capex")} {row.capex == null ? "—" : usd(row.capex)}</p>
          <p>{row.tags.totalRevenue} − {row.tags.costOfGoodsSold}</p>
          {row.sources.map(s => <a key={s.accession} href={s.url} target="_blank" rel="noreferrer">10-K · {s.accession} ↗</a>)}
        </details>
      </> : <p className="rs-alert"><b>{id.toUpperCase()}</b>　{problem === "unavailable" ?
        t("研究时点无可用年报","No public annual filing by the cutoff") :
        t("底稿缺失或口径不符","Missing or inconsistent evidence") + " · " + problem}
        {problem === "unavailable" && first?.startsWith(selection.date) && <span>　{t("可用时间","Available")} {first.slice(11)} ET</span>}
      </p>}
    </div>)}
    {audit.total != null && <div className="rs-row rs-total">
      <strong>{t("三家合计","Total")}</strong><span/><b>{usd(audit.total)}</b>{!compact && <span>100%</span>}
    </div>}
  </div>
}

export function ResearchSetup({data,initial,drawer = false,year = "latest",lens = "profit",resume}:{
  data:ChainFile; initial?:Selection; drawer?:boolean; year?:YearChoice; lens?:ReturnPoint["lens"]; resume?:ReturnPoint
}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const [selection,set] = useState<Selection>(initial ?? example)
  const [launchError,setLaunchError] = useState("")
  const {axis,date,time} = selection
  let audit: Audit | undefined
  let issue = ""
  let earlier: number | undefined
  try {
    audit = auditCohort(data,selection)
    if (!audit.complete) earlier = [2024,2023].find(y => y < axis && auditCohort(data,{...selection,axis:y}).complete)
  } catch(e) { issue = e instanceof Error ? e.message : t("底稿不可用","Evidence unavailable") }
  const launch = () => {
    try {
      if (!audit?.target) return
      launchStudy(requestFor(selection,crypto.randomUUID(),locale),resume ?? pointForPage(drawer,year,lens))
    } catch(e) { setLaunchError(e instanceof Error ? e.message : t("无法打开估值台","Cannot open valuation")) }
  }
  return <section className={drawer ? "rs-setup rs-drawer" : "rs-setup"}>
    <div className="rs-section-title">
      <h3>{t("选择研究时点","Research cutoff")}</h3>
      <button type="button" className="rs-link" onClick={() => set(example)}>{t("载入英伟达示例","Load NVIDIA example")}</button>
    </div>
    <div className="rs-fields">
      <label>{t("对齐年","Cohort year")}
        <select aria-label={t("对齐年","Cohort year")} value={axis} onChange={e=>set({...selection,axis:Number(e.target.value)})}>
          {[2023,2024,2025].map(y=><option key={y} value={y}>{y} · FY{y+1}</option>)}
        </select>
      </label>
      <label>{t("研究日","Research date")}
        <input type="date" value={date} onChange={e=>set({...selection,date:e.target.value})}/>
      </label>
      <label>{t("美东时间","US Eastern")}
        <input type="time" value={time} onChange={e=>set({...selection,time:e.target.value})}/>
      </label>
    </div>
    <p>{t("英伟达、AMD、博通 · 合并报表毛利 · 百万美元","NVIDIA, AMD, Broadcom · Consolidated gross profit · USD million")}</p>
    {!time ? <p role="alert" className="rs-alert">{t("缺少时刻，无法判断当日披露先后。请填写美东时间。","Set an ET time to order same-day filings.")}</p>
      : issue && <p role="alert" className="rs-alert">{issue}</p>}
    <button className="btn btn-copper rs-go press" type="button" disabled={!audit?.target} onClick={launch}>
      {t("到估值台反推增长","Solve growth in valuation")} <span aria-hidden="true">→</span>
    </button>
    {drawer && <button type="button" className="rs-link" disabled={!audit?.complete}
      onClick={()=>launchBatch(batchFor(selection,crypto.randomUUID(),locale),pointForPage(drawer,year,lens))}>
      {t("同时反解英伟达、AMD 和博通","Solve all three together")} →
    </button>}
    {launchError && <p role="alert" className="rs-alert">{launchError}</p>}
    {audit && <>
      <EvidenceTable audit={audit} selection={selection} compact={drawer}/>
      {audit.share != null ? <p className="rs-base" role="status">
        {t("英伟达基期占比","NVIDIA share")} <strong>{pct(audit.share)}</strong>
      </p> : <p className="rs-alert" role="status">
        {t("固定三家样本未齐，暂停计算占比。","All three members are required for shares.")}
        {audit.target && t("仍可单独反解英伟达。","NVDA can still be valued.")}
        {earlier && <button type="button" className="rs-link" onClick={() => set({...selection,axis:earlier})}>
          {t("改用对齐年 ","Use cohort ")}{earlier}
        </button>}
      </p>}
      <p>{t("高通未纳入本次回放。三家财年期末不同，占比仅指这组公司的合计毛利。","QCOM is outside this replay. Fiscal year ends differ. Shares refer only to this cohort.")}</p>
      {audit.target && !facts.quoteDates.includes(date) &&
        <p className="rs-alert">{t("没有内置同日报价，可在估值台核对本地报价或导入 CSV。","No built-in quote on this date. Check local quotes or import a CSV in valuation.")}</p>}
    </>}
    <p className="rs-note">{t("只传递公开选项。估值台将打开独立临时预览，原草稿保留。","Only public selections travel. A separate preview leaves your valuation draft intact.")}</p>
  </section>
}
