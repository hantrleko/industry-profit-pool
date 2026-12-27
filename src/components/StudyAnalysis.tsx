import { useState } from "react"
import { useLocale } from "../i18n/use-t.ts"
import { initialNotes, makeCase, saveCase, type Current, type Notes, type ResearchCase } from "../industry/cases.ts"
import { facts, requestFor, type StudyResult } from "../industry/contract.ts"
import { assumptionLine, downloadFile, makeMemo, peerScenarios } from "../industry/memo.ts"
import { launchStudy, pointForPage } from "../industry/session.ts"
import { auditCohort, delta, impliedPool, labels, pct, usd, type Projection, type Translate } from "../lib/impliedPool.ts"
import type { ChainFile } from "../lib/types.ts"
import { EvidenceTable } from "./ResearchSetup.tsx"
import { PathTable, ShareProjection } from "./ShareProjection.tsx"

function PriceNote({r,external,t}: {r:StudyResult;external:boolean;t:Translate}) {
  return <div className="rs-price-note">
    <p>
      <a href={r.quote.sourceUrl} target="_blank" rel="noreferrer">{t("原始报价","Source quote")} ↗</a>
      {" "}${r.quote.price} · {r.quote.observedAt} · {r.quote.shareBasis}
    </p>
    <p>{t("模型口径","Model basis")} {r.shareBasis}　·　{t("代回","Repriced")} ${r.repriced.toFixed(4)}
      {" "}· {t("每股误差","Residual / share")} ${r.residualPerShare.toFixed(6)}</p>
    {external && <p className="rs-alert">{t("外部文件导入，未在本机重算估值。","External file. Valuation was not recalculated locally.")}</p>}
    {r.quoteOrigin === "csv" && <p className="rs-alert">{t("用户 CSV 报价，来源待核查。","User-supplied CSV price. Verify the source.")}</p>}
  </div>
}

function PrintMemo({current,p,notes,record,t,locale}:{
  current:Current; p:Projection; notes:Notes; record?:ResearchCase; t:Translate; locale:string
}) {
  const r = current.result
  const req = r.request
  return <article className="rs-print">
    <div className="rs-section-title"><b>Eugene Finance　/　NVDA</b><span>{req.date} · {req.time} ET　/　{t("历史回放","Historical replay")}</span></div>
    <h2>{t("英伟达股价隐含的样本毛利份额","NVIDIA and the implied gross profit share")}</h2>
    <p>{t(`给定每股 ${r.price} 美元、WACC ${pct(r.input.wacc)} 和目标毛利率 ${pct(r.input.targetGrossMargin)}，前五年隐含收入年增速为 ${pct(r.growth)}。`,
      `At $${r.price} per share, ${pct(r.input.wacc)} WACC and ${pct(r.input.targetGrossMargin)} gross margin, implied annual revenue growth is ${pct(r.growth)}.`)}</p>
    <div className="rs-print-result"><b>{pct(p.start.share)} → {pct(p.end.share)}</b>　{delta(p.difference)} {t("个百分点","pp")}　·　
      {t("同行毛利年增速","Peer growth")} {pct(p.peerGrowth)}　/　{t("临界值","Threshold")} {pct(p.threshold)}</div>
    <h3>{t("年报基期与五年路径","Annual filings and five-year path")}　·　{t("百万美元","USD million")}</h3>
    {p.cohort.members.map(m => m.row && <p key={m.id}>
      <b>{m.id.toUpperCase()}</b>　FY{m.row.fy} · {m.row.end}　{t("毛利","GP")} {usd(m.row.grossProfit)}　{pct(m.row.grossProfit / p.start.total)}
      {"　"}<a href={m.row.sources[0].url}>10-K · {m.row.sources[0].accession}</a>
    </p>)}
    {req.axis === 2024 && <p>{t("博通 FY2024 年报指出，毛利增长主要来自 VMware。","Broadcom attributed much of FY2024 gross profit growth to VMware.")}</p>}
    <PathTable p={p} t={t}/>
    <p>{t("各项独立四舍五入，合计可能有尾差。","Independently rounded amounts may not sum to the displayed total.")}</p>
    <h3>{t("同行合计毛利年增速与第五年占比","Peer GP growth and year-five share")}</h3>
    <div className="rs-print-peers">{peerScenarios(p).map(x => <span key={x.rate}>{pct(x.rate,0)} → <b>{pct(x.share)}</b></span>)}</div>
    <h3>{t("价格与假设","Price and assumptions")}</h3>
    <PriceNote r={r} external={current.external} t={t}/>
    <p>{assumptionLine(r,locale)}</p>
    <h3>{t("同行假设与反证","Peer assumption and counterevidence")}</h3>
    <p>{notes.thesis || t("未填写","Unspecified")}</p>
    <h3>{t("下次核验","Next check")}</h3>
    <p>{notes.check || t("未填写","Unspecified")}</p>
    <p>{t("高于临界值时，英伟达第五年毛利占比低于基期。三家公司财年末错位，并购和业务组合影响可比性。公司合并毛利占比不能解读为芯片市场份额。价格证明文件可能晚于报价。样本与预设事后选定，排除在预测成绩之外。",
       "Above the threshold, year-five share falls below the base. Fiscal year ends and business mixes differ. Only consolidated cohort profits are compared. Evidence may postdate the quote. Retrospective selection, excluded from forecast scores.")}</p>
    <footer>{r.snapshotId && <>{t("关联估值快照","Linked valuation")} · {r.snapshotId}<br/></>}{req.pack} · {req.version} · {req.cohort} · {r.model}<br/>
      {r.createdAt} · {r.resultId} {record && <>· {record.id}</>}</footer>
  </article>
}

export function StudyAnalysis({data,current,hidden,onSave}:{
  data:ChainFile; current:Current; hidden:boolean; onSave:(c:ResearchCase)=>void
}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const r = current.result
  const req = r.request
  const [notes,setNotes] = useState<Notes>(() => {
    const old = current.saved
    return old ? {peerGrowth:old.peerGrowth,thesis:old.thesis,check:old.check} : initialNotes
  })
  const [notice,setNotice] = useState("")
  const [record,setRecord] = useState(current.saved)
  const audit = auditCohort(data,req)
  const p = audit.complete ? impliedPool(data,r,notes.peerGrowth) : null
  const unchanged = record && notes.peerGrowth === record.peerGrowth && notes.thesis.trim() === record.thesis &&
    notes.check.trim() === record.check && current.external === record.external
  const frozen = unchanged ? record : undefined
  const update = (changes:Partial<Notes>) => { setNotes({...notes,...changes}); setNotice("") }
  const again = () => launchStudy(requestFor(req,crypto.randomUUID(),locale), current.resume ?? pointForPage())
  function doAction(action:"save"|"json"|"md"|"print") {
    try {
      const local = frozen ?? makeCase({...current,saved:record},notes)
      const file = `NVDA-${req.date}-${Number((notes.peerGrowth*100).toFixed(3))}pct`
      if (action === "save") {
        saveCase(local,localStorage)
        setRecord(local)
        onSave(local)
        setNotice(t("已另存到本机，保留原记录。","Saved a separate local record."))
      }
      if (action === "json") downloadFile(file+"-case.json",JSON.stringify(local,null,2)+"\n","application/json")
      if (action === "md" && p) downloadFile(file+"-memo.md",makeMemo(current,p,notes,locale,frozen),"text/markdown;charset=utf-8")
      if (action === "print") window.print()
    } catch (e) {
      setNotice(e instanceof Error && !(e instanceof DOMException) ? e.message :
        t("本地存储不可用，请导出研究 JSON。","Local storage unavailable. Export case JSON."))
    }
  }

  return <div className="rs-study" hidden={hidden}>
    <div className="rs-intro">
      <p className="rs-kicker">NVDA　·　{req.date} {req.time} ET　·　${r.price}</p>
      <h2>{t("股价隐含多大的毛利份额？","How much of the gross profit pool does NVIDIA’s price imply?")}</h2>
      <p>{t("对齐年","Cohort")} {req.axis} · NVDA FY{req.fy}　/　{t("英伟达、AMD、博通的合并毛利。样本与预设事后选定，仅解释三家公司内部占比。","NVIDIA, AMD and Broadcom combined. Retrospective cohort and assumptions. This share is limited to these companies.")}</p>
      {current.external && <p className="rs-alert">{t("外部文件导入，未在本机重算估值。","External file. Valuation was not recalculated locally.")}</p>}
      {r.quoteOrigin === "csv" && <p className="rs-alert">{t("用户 CSV 报价，须另核来源。","User CSV quote. Verify the source.")}</p>}
    </div>
    {p ? <ShareProjection p={p} result={r} change={peerGrowth=>update({peerGrowth})} again={again}/>
      : <div className="rs-disclose"><p className="rs-alert">{t("同行资料不全，不能计算三家占比。英伟达的独立反解增速为 ","Missing peer evidence. Only NVIDIA’s implied growth is available ")}{pct(r.growth)}。</p>
          <EvidenceTable audit={audit} selection={req}/></div>}
    <details className="rs-disclose">
      <summary>{t("财报出处、价格与全部假设","Evidence, price and complete assumptions")}</summary>
      <EvidenceTable audit={audit} selection={req}/>
      {req.axis === 2024 && <p>{t("博通 FY2024 毛利增长主要来自 VMware，合并毛利变化包含非芯片业务。","Broadcom cited VMware as the main driver of gross profit growth in FY2024. Consolidated results include software.")}</p>}
      <PriceNote r={r} external={current.external} t={t}/>
      <p>{assumptionLine(r,locale)}</p>
      <p>{t("净债务 · 百万美元","Net debt · USD million")} {usd(r.basis.netDebt)}　·　{t("期末股数 · 百万股","Period-end shares · million")} {usd(r.basis.shares)}</p>
      <p>{t("合并收入模型，搜索范围 −30% 到 100%。用反解值重新估值后取五年路径。首期现金流按研究日折算。价格证明文件可能晚于行情，历史回放不计入前瞻预测成绩。",
        "Consolidated model, search range −30% to 100%. The solved path is repriced. First-year cash flow is prorated. Quote evidence may be later. Excluded from prediction scores.")}</p>
      <p>{req.pack} · {req.version} · {req.cohort} · {r.model}</p>
      <p>{t("结果编号","Result ID")} {r.resultId} {r.snapshotId && <>· {t("快照","Snapshot")} {r.snapshotId}</>}</p>
      <a href={import.meta.env.BASE_URL + "data/bridge/reconciliation.json"} target="_blank" rel="noreferrer">{t("下载 48 项核对表","48-field reconciliation")} ↗</a>
    </details>
    <section className="rs-journal">
      <div className="rs-section-title"><h3>{t("写下研究判断","Research notes")}</h3>
        <span>{facts.cohort} · {t("仅在本机","Local only")}</span></div>
      <div className="rs-notes">
        <label>{t("同行增速的依据与反证","Peer growth rationale and counterevidence")}
          <textarea maxLength={180} rows={3} value={notes.thesis} onChange={e=>update({thesis:e.target.value})}
            placeholder={t("为什么采用这个情景？什么证据会改变判断？","What supports this scenario? What would change it?")}/>
        </label>
        <label>{t("下一项可核验的经营指标","Next operating metric to verify")}
          <textarea maxLength={180} rows={3} value={notes.check} onChange={e=>update({check:e.target.value})}
            placeholder={t("记录期间、口径、核验来源和判断标准。","Period, definition, source and criterion.")}/>
        </label>
      </div>
      <div className="rs-actions">
        <button type="button" className="btn btn-copper" onClick={()=>doAction("save")}>{record ? t("另存研究副本","Save a copy") : t("保存研究","Save case")}</button>
        <button type="button" className="btn" onClick={()=>doAction("json")}>{t("导出研究 JSON","Export case JSON")}</button>
        {p && <>
          <button type="button" className="btn" onClick={()=>doAction("md")}>{t("导出备忘录","Download memo")}</button>
          <button type="button" className="btn" onClick={()=>doAction("print")}>{t("打印一页","Print one page")}</button>
        </>}
      </div>
      {notice && <p role="status" className="rs-base">{notice}</p>}
      <p>{t("研究 JSON 和备忘录包含上面的文字。另存保留旧版，回到估值台只发送公开选项。","Exports include the notes above. Saving preserves prior versions. Only public selections go to valuation.")}</p>
    </section>
    {p && <PrintMemo current={current} p={p} notes={notes} record={frozen} locale={locale} t={t}/>}
  </div>
}
