import { quoteSource } from "../industry/quoteSource.ts"
import { lazy,Suspense,useState,type ReactNode } from "react"
import { useLocale } from "../i18n/use-t.ts"
import { batchFor,closes,type Ticker } from "../industry/comparison.ts"
import { followed,type Frozen,type Study } from "../industry/comparisonCases.ts"
import { downloadStudy } from "../industry/comparisonExport.ts"
import { launchBatch } from "../industry/batchSession.ts"
import { assumptionLabel,comparableStudy } from "../lib/studyComparison.ts"
import { newYork } from "../industry/contract.ts"
import { trackFor } from "../industry/tracking.ts"
import { pointForPage,type ReturnPoint } from "../industry/session.ts"
import { biggestMove,comparePool,peerScenario,type Pool } from "../lib/comparisonPool.ts"
import { delta,labels,pct,usd,type Translate } from "../lib/impliedPool.ts"
import type { ChainFile } from "../lib/types.ts"
import { EvidenceTable } from "./ResearchSetup.tsx"
import { Dot,PoolChart } from "./PoolChart.tsx"
import { PairCheck } from "./PairCheck.tsx"
import { CommonRates } from "./CommonRates.tsx"
import { AssumptionChanges } from "./AssumptionChanges.tsx"
import { ComparisonPrint } from "./ComparisonPrint.tsx"

const ReleaseCheck = lazy(()=>import("./ReleaseCheck.tsx"))
const names = (t:Translate)=>({nvda:t("英伟达","NVIDIA"),amd:"AMD",avgo:t("博通","Broadcom")})

type Props = {study:Study;data:ChainFile;library:Frozen[];resume?:ReturnPoint;onSave:(s:Study)=>void;alerts:ReactNode}
export function ComparisonAnalysis({data,study,library,resume,onSave,alerts}:Props) {
  const {locale} = useLocale()
  const t = labels(locale)
  const {result} = study
  const req = result.request
  const pool = comparePool(data,result)
  const {priced,years} = pool
  const [growth,adjust] = useState(study.peerGrowth)
  const [rationale,reason] = useState(study.rationale)
  const [watch,monitor] = useState(study.watch)
  const [after,reveal] = useState(false)
  const [benchmark,setBenchmark] = useState("")
  const active = {...study,peerGrowth:growth,rationale,watch}
  const comparable = library.filter(c=>comparableStudy(active,c))
  const saved = comparable.find(c=>c.id===benchmark)
  const previous = saved?comparePool(data,saved.result):null
  const linked = !!result.runs[0].snapshotId
  const move = years && biggestMove(years)
  const single = priced.length===1 ? peerScenario(pool,priced[0].run,growth):null
  const priorPeer = saved && previous?.priced.length===1
    ? peerScenario(previous,previous.priced[0].run,saved.peerGrowth) : null
  const updates = followed(study)
  const live = ()=>resume??pointForPage()
  function reprice() {
    launchBatch(batchFor(req,crypto.randomUUID(),locale,req.focus),live(),active)
  }
  function follow() {
    launchBatch(trackFor(result.resultId,locale,crypto.randomUUID()),live(),active)
  }
  const blocked = {annual:t("年报缺失","Missing annual"),quote:t("缺同日报价","No quote"),
    unsolved:t("区间内无解","No supported solution"),invalid:t("输入无效","Invalid assumptions")}
  const latest = (id:Ticker)=>years?.[5].members.find(m=>m.id===id)?.share
  return <article className="cp-study">
    <div className="rs-intro cp-heading">
      <div><p className="rs-kicker">{req.date}　{req.time} ET　 /　{t("历史回放","Historical replay")}　 /　{req.axis}</p>
        <h2>{years?t("三家公司估值与毛利份额","Gross profit shares implied by three prices"):
          priced.length===1?names(t)[priced[0].run.id]+t("的隐含增长与同行情景"," · Implied growth and peers"):t("同日估值对照","Same-day valuations")}</h2></div>
      <div className="rs-actions"><button type="button" className="btn btn-copper" onClick={reprice}>{t("去估值台重算","Reprice in valuation")} →</button>
        <button type="button" className="btn" onClick={()=>window.print()}>{t("打印一页","Print memo")}</button></div>
    </div>
    {study.external && <p className="rs-alert">{t("含外部文件，需自行核实来源。","Includes external files. Verify sources.")}</p>}
    {result.blocked.length>0 && <p role="status" className="rs-alert">
      {result.blocked.map(g=>g.id.toUpperCase()+" · "+blocked[g.reason]).join("　")}　{t("三家联合份额暂停。","Joint shares withheld.")}</p>}
    <div className="cp-matrix">
      <div className="cp-matrix-header" aria-hidden="true">
        {[t("公司","Issuer"),t("美元 / 股","USD / sh."),"WACC",t("目标毛利率","Target GM"),t("前五年收入年增","CAGR Y1–5"),t("基期份额","Base share"),
          t("第 5 年份额","Y5 share"),t("变化（百分点）","Change (pp)")].map(label=><span key={label}>{label}</span>)}
      </div>
      {priced.map(({run:r,row,baseShare})=>{
        const end = latest(r.id)
        return <div key={r.id} className="cp-matrix-row" data-testid={"row-"+r.id}>
          <div><b><Dot id={r.id}/>{r.id.toUpperCase()}</b><small>FY{row.fy}</small></div>
          <div><small>{t("美元 / 股","USD / sh.")}</small><a href={quoteSource(r.quote.sourceUrl)} target="_blank" rel="noreferrer">{r.price.toFixed(2)} ↗</a></div>
          <div><small>WACC</small>{pct(r.input.wacc)}</div>
          <div><small>{t("目标毛利率","Target GM")}</small>{pct(r.input.targetGrossMargin)}</div>
          <div><small>{t("前五年收入年增","CAGR Y1–5")}</small><strong>{pct(r.growth)}</strong></div>
          <div><small>{t("基期份额","Base share")}</small>{baseShare===null?"—":pct(baseShare)}</div>
          <div><small>{t("第 5 年份额","Y5 share")}</small><b>{end===undefined?"—":pct(end)}</b></div>
          <div><small>{t("变化（百分点）","Change (pp)")}</small>
            {end===undefined||baseShare===null?"—":<b className={end>=baseShare?"cp-gain":"cp-loss"}>{delta(end-baseShare)}</b>}</div>
        </div>
      })}
    </div>
    {years&&move&&<>
      <div className="cp-insight">
        <b>{names(t)[move.id]}　{pct(move.start)} → {pct(move.end)}</b>
        <span>{t("按本组假设，三家毛利合计从基期的","Under these assumptions, combined gross profit moves from")} {usd(years[0].total)}
          {t(" 变为第五年的 "," to ")}{usd(years[5].total)} {t("百万美元。份额只反映这组三家公司的合并毛利。","million USD. Shares cover only these three consolidated companies.")}</span>
      </div>
      <PoolChart years={years}/>
    </>}
    {single&&<section className="cp-single">
      <h3>{t("单家公司情景","Single-company scenario")}　·　{priced[0].run.id.toUpperCase()}</h3>
      <label>{t("另外两家合计毛利年增假设","Assumed peer gross profit growth")}　<b>{pct(growth,1)}</b>
        <input type="range" min={0} max={35} step=".5" value={growth*100} onChange={e=>adjust(Number(e.target.value)/100)}/></label>
      <div className="cp-picks" role="group" aria-label={t("同行增速","Peer growth")}>
        {[.05,.15,.25].map(rate=><button key={rate} aria-pressed={rate===growth} onClick={()=>adjust(rate)}>{pct(rate,0)}</button>)}
      </div>
      <div className="cp-caption"><b>{t("第五年份额","Year 5 share")} {pct(single[5].share)}</b>
        <span>{t("维持基期份额的同行临界增速","Peer CAGR for unchanged share")} {pct(priced[0].grossCagr)}</span></div>
      <table className="cp-pair"><thead><tr><th>{t("模型年","Year")}</th>
        <th>{priced[0].run.id.toUpperCase()} {t("毛利","GP")}</th><th>{t("同行毛利","Peer GP")}</th><th>{t("份额","Share")}</th></tr></thead>
        <tbody>{single.map(pt=><tr key={pt.year}><th scope="row">{pt.year||t("基期","Base")}</th>
          <td>{usd(pt.grossProfit)}</td><td>{usd(pt.peerGross)}</td><td>{pct(pt.share)}</td></tr>)}</tbody></table>
      <p>{t("该假设只影响此公司情景。多家公司的单独情景不能相加。","This peer assumption applies only here. Standalone shares cannot be added.")}</p>
    </section>}
    {!years&&!single&&<p>{t("三家基期或路径不完整，只对比已求解的估值。","Some bases or paths are missing. Only solved valuations are shown.")}</p>}
    <p className="cp-footnote">{t("前五年按固定毛利率反解合并收入增速。各公司期末不同，博通包含 VMware 业务。价格依据可能稍晚申报，假设不代表当时市场共识。","Conditional five-year revenue CAGR at fixed margins. Fiscal calendars differ. Broadcom includes VMware. Price evidence may be filed later. Presets are assumptions.")}</p>
    {priced.length>1&&<PairCheck pool={pool} t={t}/>}
    {years && <CommonRates pool={pool} data={data} t={t}/>}
    <details className="cp-details">
      <summary>{t("查看估值倍数、价格代回与财报来源","Inspect EV multiples, price checks and filings")}</summary>
      <p className="cp-footnote">{t("EV 估算采用当日股价乘基期股数，再加基期净债务。倍数以选定年度收入和毛利为分母。金额为百万美元。","EV proxy uses price × base shares plus base net debt. Multiples use reported annual sales and gross profit. USD million.")}</p>
      <ValuationEvidence pool={pool} t={t}/>
      <EvidenceTable audit={pool.audit} selection={req}/>
    </details>
    {!!comparable.length && <section className="cp-version">
      <label>{t("对比同日已存假设","Compare saved assumptions")}
        <select value={benchmark} onChange={e=>setBenchmark(e.target.value)}>
          <option value="">{t("选择相同报价的历史版本","Choose a matching valuation")}</option>
          {comparable.map(c=><option key={c.id} value={c.id}>{assumptionLabel(c,t)} · {c.id.slice(0,8)}</option>)}</select>
      </label>
      {saved && <p className="cp-note">{t("已存版本 → 当前版本","Saved → Current")}　·　{saved.savedAt.slice(0,19).replace("T"," ")} UTC</p>}
      {single && priorPeer && saved && <p>{t("同行毛利年增","Peer GP CAGR")} {pct(saved.peerGrowth)} → {pct(growth)}
       　{t("第五年份额","Y5 share")} {pct(priorPeer[5].share)} → {pct(single[5].share)} ({delta(single[5].share-priorPeer[5].share)} pp)</p>}
      {previous && <AssumptionChanges prior={previous} active={pool} t={t}/>}
    </section>}
    <section className="cp-journal" aria-labelledby="cp-research">
      <div className="rs-section-title"><h3 id="cp-research">{t("研究判断与跟踪","Research notes and tracking")}</h3>
        <span>{result.resultId.slice(0,8)} · {linked?t("已关联估值快照","Linked snapshots"):t("未关联快照","No linked snapshots")}</span></div>
      <div className="rs-notes">
        <label>{t("判断依据","Rationale")}<textarea value={rationale} maxLength={3000} onChange={e=>reason(e.target.value)}
          placeholder={t("什么因素能支持这里的增长和毛利率？","What could sustain these growth and margin assumptions?")}/></label>
        <label>{t("下次要验证什么","Next check")}<textarea value={watch} maxLength={3000} onChange={e=>monitor(e.target.value)}
          placeholder={t("记录需要跟踪的毛利率或可能推翻判断的新证据。","Name a margin or disclosure that could change your view.")}/></label>
      </div>
      <div className="rs-actions">
        <button className="btn btn-copper" onClick={()=>onSave(active)}>{t("保存研究版本","Save study version")}</button>
        <button className="btn" onClick={()=>downloadStudy(pool,active,"md",t)}>{t("备忘录","Memo")} MD</button>
        <button className="btn" onClick={()=>downloadStudy(pool,active,"csv",t)}>{t("路径","Paths")} CSV</button>
        <button className="btn" onClick={()=>downloadStudy(pool,active,"json",t)}>{t("估值","Valuation")} JSON</button>
      </div>
      {alerts}
      <p>{t("估值 JSON 仅含模型结果。笔记与复核记录随研究版本保存，可在下方备份。","Valuation JSON contains model results. Save a study and back up the archive for notes and reviews.")}</p>
      <div className="cp-follow">
        <div><b>{t("未来预测","Forward forecasts")}</b>
          <p>{linked?t("按当前日期封存区间。在估值台追加实际披露和更正，返回后另存版本。","Freeze at the current date. Add evidence in valuation and save the returned update as a new version."):
            t("先去估值台重算并保存快照，再带回结果关联预测。","Reprice, save snapshots in valuation and return to link forecasts.")}</p>
        </div>
        {linked && <button className="btn" onClick={follow}>{t("去估值台跟踪","Open forecast ledger")} →</button>}
      </div>
      {!!updates.length && <ForecastHistory study={study} t={t}/>}
    </section>
    {req.axis===2024&&req.date==="2025-02-27"&&<section className="cp-later">
      <div className="cp-follow">
        <div><b>{t("事后复核","Retrospective check")}</b>
          <p>{t("仅在展开后显示研究日之后的季度和年度数据。不会改动原模型或计入预测成绩。","Open to reveal later quarters and annuals. The original valuation and forecast scores stay unchanged.")}</p></div>
        <button type="button" className="btn" aria-expanded={after} onClick={()=>reveal(!after)}>{after?t("收起后续披露","Hide later releases"):t("查看下一次披露","Show next disclosure")}</button>
      </div>
      {after&&<Suspense fallback={<p>{t("读取披露…","Loading disclosures…")}</p>}><ReleaseCheck pool={pool} data={data} t={t}/></Suspense>}
    </section>}
    <p className="cp-versions">{req.model}　·　{req.version}　·　{req.tape}　·　{result.resultId}</p>
    <ComparisonPrint pool={pool} study={active} t={t}/>
  </article>
}

function ValuationEvidence({pool,t}:{pool:Pool;t:Translate}) {
  return <div className="cp-evidence">{pool.priced.map(({row,run:r,grossCagr,ev,equity,evSales,evGross})=>{
    const split = closes.splits.find(s=>s.id===r.id)?.split
    return <div key={r.id}>
      <h4><Dot id={r.id}/>{r.id.toUpperCase()}　·　FY{row.fy}</h4>
      <p>{t("股权价值估算","Equity proxy")} {usd(equity)}　·　EV {usd(ev)}</p>
      <p><b>{t("EV / 收入","EV / sales")} {evSales.toFixed(2)}×　·　{t("EV / 毛利","EV / GP")} {evGross.toFixed(2)}×</b></p>
      <p>{t("股数（百万）","Shares (m)")} {usd(r.basis.shares)}　·　{t("净债务","Net debt")} {usd(r.basis.netDebt)}</p>
      <p>{newYork(Date.parse(r.quote.observedAt)).replace("T"," ")} ET</p>
      <a href={quoteSource(r.quote.sourceUrl)} target="_blank" rel="noreferrer">{r.quoteOrigin==="filing"?"SEC":"CSV"} · ${r.quote.price.toFixed(2)} ↗</a>
      <p>{r.quote.shareBasis} → {r.shareBasis}</p>
      {split && <a href={split.sourceUrl} target="_blank" rel="noreferrer">{split.effectiveDate} · {split.ratio}∶1 ↗</a>}
      <p>{t("代回","Repriced")} ${r.repriced.toFixed(5)} · Δ {r.residualPerShare.toFixed(5)}</p>
      <p>{t("第 6–10 年增速","Y6–10 growth")} {pct(r.input.volumeGrowthYears6to10)}<br/>
        {t("永续增长率","Terminal g")} {pct(r.input.terminalGrowthRate)}　·　ROIC {pct(r.input.terminalRoic)}<br/>
        {t("五年毛利复合增速","GP CAGR")} {pct(grossCagr)}</p>
      <details><summary>{t("完整假设与路径","All inputs and paths")}</summary>
        <pre className="cp-json">{JSON.stringify({input:r.input,path:r.path,snapshotId:r.snapshotId},null,2)}</pre></details>
    </div>
  })}</div>
}
function ForecastHistory({study,t}:{study:Study;t:Translate}) {
  const outcomes = {pending:t("待披露","Pending"),within:t("区间内","Within"),above:t("高于区间","Above"),
    below:t("低于区间","Below"),unverified:t("待核时间","Unverified"),ineligible:t("不计分","Ineligible")}
  const verdict = {supported:t("支持","Supported"),falsified:t("反驳","Falsified"),inconclusive:t("证据不足","Inconclusive")}
  return <div>{followed(study).map(e=><div className="cp-review-row" key={e.id}>
    <b>{e.companyId.toUpperCase()} · {e.metric} · {e.period} · {e.lower}–{e.upper}{e.unit}　{outcomes[e.outcome]}</b>
    <p>{t("封存","Frozen")} {e.frozenAt} · {t("截止","Deadline")} {e.deadline}</p>
    {e.evidence.map((p,i)=><p key={i}><a href={p.sourceUrl} target="_blank" rel="noreferrer">#{i+1} · {p.publishedAt}　{p.value}{e.unit} ↗</a> {p.correctionReason}</p>)}
    {e.reviews.map((v,i)=><p key={i}>{t("依据证据","Evidence")} #{v.evidenceCount}　·　<b>{verdict[v.conclusion]}</b>　{v.note}</p>)}
  </div>)}</div>
}
