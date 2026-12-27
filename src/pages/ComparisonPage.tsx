import { quoteSource } from "../industry/quoteSource.ts"
import { useEffect, useLayoutEffect, useState, type ChangeEvent } from "react"
import { useLocation,useNavigate } from "react-router-dom"
import { Gate } from "../components/States.tsx"
import { ComparisonSetup } from "../components/ComparisonSetup.tsx"
import { ComparisonAnalysis } from "../components/ComparisonAnalysis.tsx"
import { useLocale } from "../i18n/use-t.ts"
import { cutoff,equalRecord as sameValuation,ensure,example,isId,type Selection } from "../industry/contract.ts"
import { batchSummary,checkComparison,saveText,type Focus } from "../industry/comparison.ts"
import { consumeReturn,pendingBatch,readReturn } from "../industry/batchSession.ts"
import { appendUpdate,begin,fileLimit,followed,keepActive,loadLibrary,previewRestore,recall,restoreCases,
  saveStudy,unpack,type Study } from "../industry/comparisonCases.ts"
import { checkUpdate } from "../industry/tracking.ts"
import { pointForPage,selectionOf,type ReturnPoint } from "../industry/session.ts"
import demo from "../industry/us3-example.json"
import { comparePool } from "../lib/comparisonPool.ts"
import { labels,pct } from "../lib/impliedPool.ts"
import { assumptionLabel } from "../lib/studyComparison.ts"
import { getShare,parseShare,patchShare,serializeShare } from "../lib/share.ts"
import type { ChainFile } from "../lib/types.ts"

const here = "/expectations/compare"
type Handoff = ReturnType<typeof readReturn>
type Start = {current?:Study;receipt?:Handoff;resume?:ReturnPoint;initial?:Selection;focus?:Focus;error?:string;exit?:boolean}
function message(e:unknown) {
  if (e instanceof DOMException) return "无法使用存储，请保存 JSON。 / Storage unavailable. Export JSON."
  return e instanceof Error && e.name==="Error"?e.message:"请核对研究文件、版本或返回链接。 / Check the file or return link."
}
function valid(data:ChainFile,study:Study) {
  comparePool(data,study.result)
  return study
}
function start(data:ChainFile, search:string,active:unknown): Start {
  try {
    const p = new URLSearchParams(search)
    if (p.has("axis") || p.has("date") || p.has("time")) {
      const initial = {axis:Number(p.get("axis")),date:p.get("date")??"",time:p.get("time")??""}
      const expected = new URLSearchParams({axis:String(initial.axis),date:initial.date,time:initial.time})
      p.sort();expected.sort()
      ensure(p.toString()===expected.toString() && [2023,2024,2025].includes(initial.axis))
      cutoff(initial)
      return {initial}
    }
    if (p.has("example")) {
      ensure(p.toString()==="example=us3")
      return {current:valid(data,begin(checkComparison(demo)))}
    }
    if (p.has("receipt")) {
      const token = p.get("receipt")
      ensure(isId(token) && p.toString()==="receipt="+token)
      const receipt = readReturn(token,sessionStorage)
      valid(data,receipt.incoming)
      const prev = recall(receipt.pending.previous)
      return {receipt,resume:receipt.pending.resume,current:prev?valid(data,prev):undefined}
    }
    if (p.has("resume")) {
      const token = p.get("resume")
      ensure(isId(token) && p.toString()==="resume="+token)
      const {resume,request,previous} = pendingBatch(token,sessionStorage)
      const prior = recall(previous)
      const initial = request.schema==="industry-request/v2" ? selectionOf(request) : undefined
      const focus = request.schema==="industry-request/v2"? request.focus:undefined
      return {current:prior?valid(data,prior):undefined,resume,initial,focus,exit:!prior&&resume.drawer&&location.port!=="43123"}
    }
    const prior = recall(active)
    return {current:prior?valid(data,prior):undefined}
  } catch(e) { return {error:message(e)} }
}
export default function ComparisonPage() {
  return <Gate>{data=><Workspace data={data}/>}</Gate>
}
function Workspace({data}:{data:ChainFile}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const nav = useNavigate()
  const route = useLocation()
  const [entry] = useState(()=>start(data,route.search,route.state?.active))
  const [current,setCurrent] = useState(entry.current)
  const [instance,setInstance] = useState(0)
  const [preview,showPreview] = useState(entry.receipt?.incoming)
  const [handoff,setHandoff] = useState(entry.receipt)
  const [restore,setRestore] = useState<ReturnType<typeof previewRestore>>()
  const [library,setLibrary] = useState(loadLibrary)
  const [error,fail] = useState(entry.error)
  const [notice,tell] = useState("")
  const [initial,setInitial] = useState(entry.initial)
  const [focus,setFocus] = useState(entry.focus)
  const resume = entry.resume
  const list = library.data.cases
  const req = current?.result.request
  useLayoutEffect(()=>{
    if (resume) patchShare(parseShare(resume.hash).share)
    if (entry.exit && resume) nav({pathname:"/",hash:"#"+resume.hash},{replace:true,state:{resume,selection:entry.initial}})
  },[resume,nav,entry])
  useEffect(()=>{
    const update = ()=>setLibrary(loadLibrary())
    window.addEventListener("storage",update)
    return ()=>window.removeEventListener("storage",update)
  },[])
  function replace(active?:string) {
    nav({pathname:here,hash:"#"+serializeShare(getShare())},{replace:true,state:{active}})
  }
  function reset() { fail("");tell("");showPreview(undefined);setHandoff(undefined);setRestore(undefined) }
  function top() {
    window.scrollTo({top:0,behavior:"instant"})
    requestAnimationFrame(()=>document.getElementById("comparison-top")?.focus({preventScroll:true}))
  }
  function back() {
    nav({pathname:"/",hash:"#"+serializeShare(getShare())},{state:{resume:resume??pointForPage(),selection:req?selectionOf(req):initial}})
  }
  function open(study:Study) {
    valid(data,study)
    const id = keepActive(study)
    reset();setInstance(n=>n+1);setCurrent(study);setInitial(selectionOf(study.result.request));setFocus(study.result.request.focus)
    if (!id) tell(t("临时存储不可用，请在刷新前下载。","Session unavailable. Download before refreshing."))
    replace(id);top()
  }
  function setup() {
    if (req) { setInitial(selectionOf(req));setFocus(req.focus) }
    reset();setCurrent(undefined);replace();top()
  }
  function accept() {
    try {
      ensure(preview)
      const conflict = list.some(c=>c.result.resultId===preview.result.resultId &&
        !sameValuation(c.result,preview.result))
      ensure(!conflict,t("研究编号冲突，已保留本地记录。","Conflicting result ID. Local copies preserved."))
      if (handoff) consumeReturn(handoff,sessionStorage)
      open(preview)
    } catch(e) { fail(message(e)) }
  }
  function dismiss() {
    if (handoff) {
      try { consumeReturn(handoff,sessionStorage) } catch { /* expired */ }
      if (current) replace(keepActive(current))
      else replace()
    }
    reset()
  }
  function save(study:Study) {
    try {
      fail("")
      const saved = saveStudy(study)
      setLibrary({data:saved,ok:true})
      setCurrent(study)
      replace(keepActive(study))
      tell(t("已保存为独立版本。","Saved as a separate version."))
    } catch(e) { fail(message(e)) }
  }
  async function load(event:ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value=""
    if (!file) return
    try {
      fail(""); tell("")
      ensure(file.size<=fileLimit,t("文件须小于 4 MB","File limit is 4 MB"))
      const text = await file.text()
      const parsed = JSON.parse(text)
      if (parsed.schema==="profit-comparison-backup/v1") {
        const plan = previewRestore(text)
        for (const study of plan.merged.cases) valid(data,unpack(study))
        setRestore(plan)
      } else if (parsed.schema==="industry-review/v1") {
        const id = parsed.request?.resultId
        const saved = list.find(c=>c.result.resultId===id)
        const prior = current?.result.resultId===id?current:saved?unpack(saved):undefined
        ensure(prior,t("请先打开配套的估值研究。","Open the original study first."))
        showPreview(appendUpdate(prior,checkUpdate(parsed,prior.result),true))
      } else {
        const study = valid(data,begin(checkComparison(parsed),true))
        const known = list.find(c=>c.result.resultId===study.result.resultId)
        if (known) {
          ensure(sameValuation(known.result,study.result),t("研究编号与本地数据冲突","Conflicting case ID"))
          showPreview({...unpack(known),external:true})
          tell(t("已有同一估值，将打开最近保存的研究。","Already saved. Opening the latest matching case."))
        } else showPreview(study)
      }
      top()
    } catch(e) { fail(message(e)) }
  }
  function restoreNow() {
    try {
      ensure(restore)
      const data = restoreCases(restore)
      setLibrary({data,ok:true});reset()
      tell(t("备份已合并，本地原记录保持不变。","Backup merged. Local cases preserved."))
    } catch(e) { fail(message(e)) }
  }
  const alert = <>{error && <p className="rs-alert rs-banner" role="alert">{error}</p>}
    {notice && <p className="cp-note" role="status">{notice}</p>}</>
  if (entry.exit) return null
  return <div className="rs-work cp-work" id="comparison-top" tabIndex={-1}>
    <div className="rs-toolbar">
      <button type="button" className="rs-link" onClick={back}>← {resume?.drawer?t("回到公司详情","Back to company"):t("回到产业链","Back to chain")}</button>
      <div className="rs-actions">
        {!preview&&!restore&&<>
          <button type="button" className="btn btn-copper" onClick={()=>nav("/expectations/rolling")}>{t("滚动四季与历史对比","Rolling comparison")}</button>
          <button type="button" className="rs-link" onClick={()=>nav({pathname:"/expectations",hash:"#"+serializeShare(getShare())})}>{t("英伟达单独研究","NVIDIA peer study")}</button>
          {current && <button type="button" className="btn" onClick={setup}>{t("更改研究日","Change date")}</button>}
          <label className="btn rs-file">{t("导入结果或备份","Import result or backup")}
            <input type="file" accept=".json,application/json" className="sr-only" onChange={load}/></label>
        </>}
      </div>
    </div>
    {(!current||preview||restore)&&alert}
    {!library.ok && <p role="alert" className="rs-alert">{t("无法读取本地研究库，原记录未改动。仍可下载结果。","Local archive unavailable. Records untouched. File export is available.")}</p>}
    {restore ? <section className="rs-review">
      <div className="rs-intro"><h2>{t("核对研究备份","Check study backup")}</h2>
        <p>{t("新增版本","Additions")} {restore.additions}　·　{t("已存在","Duplicates")} {restore.duplicates}</p></div>
      {restore.merged.cases.slice(0,restore.additions).map(c=><p key={c.id}>{batchSummary(c.result)}　·　{c.id.slice(0,8)}</p>)}
      <div className="rs-actions"><button className="btn btn-copper" disabled={!restore.additions} onClick={restoreNow}>{t("确认合并","Confirm merge")}</button>
        <button className="btn" onClick={dismiss}>{t("取消","Cancel")}</button></div>
    </section> : preview ? <section className="rs-review">
      <div className="rs-intro"><p className="rs-kicker">{t("历史回放","Historical replay")}　/　{preview.result.request.date} {preview.result.request.time} ET</p>
        <h2>{t("核对带回的研究","Review incoming study")}</h2>
        <p>{preview.external?t("文件来自外部，请核实来源。通过格式校验不代表已验证作者或重新运行 DCF。","External file. Check sources. Validation does not authenticate the author or rerun DCF."):
          t("匹配本标签页的请求。确认后只打开预览，不会自动写入研究库。","Matched this tab. Opening does not save to your library.")}</p></div>
      {preview.result.runs.map(r=><div className="cp-incoming" key={r.id}>
        <b>{r.id.toUpperCase()}</b><a href={quoteSource(r.quote.sourceUrl)} target="_blank" rel="noreferrer">${r.price.toFixed(2)} ↗</a>
        <span>WACC {pct(r.input.wacc)}</span><span>{t("毛利率","GM")} {pct(r.input.targetGrossMargin)}</span><b>{t("收入年增","CAGR")} {pct(r.growth)}</b>
      </div>)}
      {!!preview.updates.length && <p className="cp-note">{t("关联预测","Linked forecasts")} · {followed(preview).length}</p>}
      <details><summary>{t("核对全部字段","Inspect fields")}</summary><pre className="cp-json">{JSON.stringify(preview,null,2)}</pre></details>
      <div className="rs-actions"><button className="btn btn-copper" onClick={accept}>{t("确认打开研究","Open study")}</button>
        <button className="btn" onClick={dismiss}>{t("取消","Cancel")}</button></div>
    </section> : current ? <ComparisonAnalysis key={instance} study={current} data={data}
      library={list} resume={resume} onSave={save} alerts={alert}/> :
      <>
        <div className="rs-intro">
          <p className="rs-kicker">NVDA　/　AMD　/　AVGO　 ·　{t("历史回放","Historical replay")}</p>
          <h2>{t("从同日股价看三家毛利份额","What gross profit shares do the three prices imply?")}</h2>
          <p>{t("先各自反解收入增长，再用三条毛利路径计算每一年的份额。","Solve revenue growth separately, then combine the three gross profit paths each year.")}</p>
        </div>
        <button className="btn rs-demo-link" onClick={()=>open(begin(checkComparison(demo)))}>{t("查看三家公司示例","Open worked example")}　·　2025-02-27　/　16:00 ET　→</button>
        <ComparisonSetup data={data} initial={initial??example} target={focus} resume={resume}/>
      </>}
    {!preview&&!restore&&<section className="cp-library">
      <div className="rs-section-title"><h3>{t("同日研究记录","Comparison archive")}　{list.length}</h3>
        <button disabled={!list.length} className="btn" onClick={()=>saveText(JSON.stringify(library.data),"comparison-backup.json")}>{t("备份全部比较","Back up comparisons")}</button></div>
      {!list.length && <p>{t("仅在此浏览器保存。估值快照和预测账本请在估值台另行备份。","Stored in this browser. Back up scenarios and forecasts separately in valuation.")}</p>}
      {list.map(c=><div className="rs-saved" key={c.id}>
        <div><b>{batchSummary(c.result)} · {c.result.request.time} ET</b>
          <p className="cp-rates">{assumptionLabel(c,t)}</p>
          <p>{c.savedAt.slice(0,19).replace("T"," ")} UTC　·　{c.id.slice(0,8)}　·　{t("跟踪","Tracked")} {followed(c).length}</p></div>
        <button type="button" className="btn" onClick={()=>{try {open(unpack(c))} catch(e){fail(message(e))}}}>{t("打开版本","Open version")}</button>
      </div>)}
    </section>}
  </div>
}
