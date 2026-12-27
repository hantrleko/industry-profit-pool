import { useEffect, useLayoutEffect, useState, type ChangeEvent } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { ResearchSetup } from "../components/ResearchSetup.tsx"
import { StudyAnalysis } from "../components/StudyAnalysis.tsx"
import bundle from "../industry/nvda-example.json"
import { Gate } from "../components/States.tsx"
import { useLocale } from "../i18n/use-t.ts"
import { checkResult, ensure, example, type Selection } from "../industry/contract.ts"
import { loadCases, matchCase, maxFile, parseFile, recover, remember, type Current, type ResearchCase } from "../industry/cases.ts"
import { consume, pointForPage, readHandoff, readPending, selectionOf, type Handoff, type ReturnPoint } from "../industry/session.ts"
import { auditCohort, labels, pct, usd } from "../lib/impliedPool.ts"
import { getShare, parseShare, patchShare, serializeShare } from "../lib/share.ts"
import type { ChainFile } from "../lib/types.ts"

type Start = {
  current?:Current
  review?:Current
  handoff?:Handoff
  resume?:ReturnPoint
  selection?:Selection
  error?:string
  exit?:boolean
}
function message(error:unknown) {
  if (error instanceof DOMException) return "浏览器未允许存储，请用 JSON 文件。 / Use a JSON file."
  return error instanceof Error && !(error instanceof SyntaxError || error instanceof TypeError || error instanceof RangeError)
    ? error.message : "文件或返回信息无效，请核对版本。 / Check the file or link format."
}

function validate(data:ChainFile,current:Current) {
  const {request} = checkResult(current.result)
  ensure(auditCohort(data,request).target,"英伟达底稿不匹配 / NVDA evidence mismatch")
  return current
}

function start(data:ChainFile,search:string,active:unknown): Start {
  try {
    const params = new URLSearchParams(search)
    if (params.has("example")) {
      ensure(params.toString() === "example=nvda-fy2025")
      const current = validate(data,{result:checkResult(bundle),external:false})
      return {current,selection:selectionOf(current.result.request)}
    }
    if (params.has("receipt")) {
      ensure(params.getAll("receipt").length === 1 && !params.has("resume"))
      const handoff = readHandoff(params.get("receipt")!,sessionStorage)
      const {resume,request} = handoff.pending
      const review = validate(data,{result:handoff.result,external:false,resume})
      return {handoff,review,resume,selection:selectionOf(request)}
    }
    if (params.has("resume")) {
      const {resume,request} = readPending(params.get("resume")!,sessionStorage)
      return {resume,selection:selectionOf(request),exit:resume.drawer && location.port !== "43123"}
    }
    const current = recover(active)
    if (current) return {current:validate(data,current),resume:current.resume,selection:selectionOf(current.result.request)}
    return {}
  } catch(e) { return {error:message(e)} }
}

export default function ExpectationsPage() {
  return <Gate>{data=><Workspace data={data}/>}</Gate>
}

function Workspace({data}:{data:ChainFile}) {
  const {locale} = useLocale()
  const t = labels(locale)
  const nav = useNavigate()
  const route = useLocation()
  const [entry] = useState(()=>start(data,route.search,route.state?.active))
  const [current,setCurrent] = useState(entry.current)
  const [preview,setPreview] = useState(entry.review)
  const [error,setError] = useState(entry.error)
  const [archive,setArchive] = useState(loadCases)
  const [handoff,setHandoff] = useState(entry.handoff)
  const [sessionError,setSessionError] = useState(false)
  const [instance,setInstance] = useState(0)
  const selection = current ? selectionOf(current.result.request) : entry.selection
  const point = current?.resume ?? entry.resume

  useLayoutEffect(() => {
    if (entry.resume) patchShare(parseShare(entry.resume.hash).share)
    if (entry.exit) {
      nav({pathname:"/",hash:"#"+entry.resume!.hash},{replace:true,state:{resume:entry.resume,selection:entry.selection}})
    }
  },[entry,nav])

  useEffect(() => {
    const update = () => setArchive(loadCases())
    window.addEventListener("storage",update)
    return () => window.removeEventListener("storage",update)
  },[])

  function backToChain() {
    const resume = {...(point ?? pointForPage()),drawer:true}
    nav({pathname:"/",hash:"#"+serializeShare(getShare())},{state:{resume,selection:selection ?? example}})
  }
  function replaceUrl(active?:string) {
    nav({pathname:"/expectations",hash:"#"+serializeShare(getShare())},{replace:true,state:{active}})
  }
  function open(next:Current,move = true) {
    const key = remember(next)
    setSessionError(!key)
    setCurrent(next)
    setPreview(undefined)
    setError("")
    setHandoff(undefined)
    replaceUrl(key)
    if (move) {
      setInstance(prev=>prev+1)
      window.scrollTo(0,0)
      window.requestAnimationFrame(()=>document.getElementById("rs-top")?.focus({preventScroll:true}))
    }
  }
  function returnToSetup() {
    setCurrent(undefined)
    setPreview(undefined)
    setHandoff(undefined)
    setError("")
    setSessionError(false)
    replaceUrl()
    window.scrollTo(0,0)
  }
  function onSave(c:ResearchCase) {
    setArchive(loadCases())
    if (current) open({...current,saved:c},false)
  }

  async function readFile(event:ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    try {
      ensure(file.size <= maxFile,"只接受不超过 64 KB 的研究 JSON。 / Maximum 64 KB.")
      const item = validate(data,parseFile(await file.text()))
      setPreview({...item,resume:point})
      setHandoff(undefined)
      setError("")
      setArchive(loadCases())
      window.scrollTo(0,0)
      window.requestAnimationFrame(()=>document.getElementById("rs-review-title")?.focus({preventScroll:true}))
    } catch(e) {
      setError(message(e))
      setPreview(undefined)
      window.scrollTo(0,0)
    }
  }

  const match = preview && matchCase(archive.list,preview)
  function accept() {
    if (!preview) return
    try {
      validate(data,preview)
      if (handoff) consume(handoff,sessionStorage)
      // An explicit copy after an ID conflict must not retain a link to someone else's snapshot.
      if (match === "conflict") {
        const copy = {...preview.result,resultId:crypto.randomUUID(),snapshotId:null}
        open({...preview, result:copy, external:true,
          saved:preview.saved ? {...preview.saved,result:copy,id:crypto.randomUUID(),parentId:null,external:true} : undefined})
      } else open(preview)
    } catch(e) { setError(message(e)) }
  }

  if (entry.exit) return null
  return <div className="rs-work" id="rs-top" tabIndex={-1}>
    <div className="rs-toolbar">
      <button type="button" className="rs-link" onClick={backToChain}>← {t("回到英伟达详情","Back to NVIDIA")}</button>
      <div className="rs-actions">
        <button type="button" className="btn btn-copper" onClick={()=>nav("/expectations/rolling")}>{t("滚动四季与历史对比","Rolling comparison")}</button>
        <button type="button" className="btn" onClick={()=>nav({pathname:"/expectations/compare",hash:"#"+serializeShare(getShare())})}>
          {t("三家同日比较","Compare all three")} →
        </button>
        {current && !preview && <button className="btn" type="button" onClick={returnToSetup}>{t("新研究","New study")}</button>}
        <label className="btn rs-file">
          {t("导入研究 JSON","Import JSON")}
          <input type="file" accept=".json,application/json" className="sr-only" onChange={readFile}/>
        </label>
      </div>
    </div>
    {error && <p className="rs-alert rs-banner" role="alert">{error}</p>}
    {sessionError && <p className="rs-alert rs-banner" role="status">{t("临时存储不可用，刷新前请导出研究 JSON。","Export a case file before refreshing. Session storage unavailable.")}</p>}
    {current && !preview && !current.external && current.result.resultId === bundle.resultId &&
      <p className="rs-example-note">{t("已算示例 · 使用估值台保存的历史结果，可在下方更改同行情景或返回估值台重算。","Saved example. Vary peer growth below or reopen valuation to recalculate.")}</p>}
    {preview ? <section className="rs-review">
      <div className="rs-intro">
        <p className="rs-kicker">NVDA　·　{t("历史回放","Historical replay")}　/　{t("估值结果","Valuation")}</p>
        <h2 id="rs-review-title" tabIndex={-1}>{t("核对英伟达估值结果","Review the NVIDIA valuation")}</h2>
        <p>{preview.result.request.date} · {preview.result.request.time} ET　/　FY{preview.result.request.fy}　·　{preview.result.request.end}　/　{preview.result.request.cohort}</p>
      </div>
      <div className="rs-metrics">
        <div><p>{t("历史价格","Historical price")}</p><b>${preview.result.price}</b></div>
        <div><p>{t("隐含收入年增速","Implied annual growth")}</p><b>{pct(preview.result.growth)}</b></div>
        <div><p>{t("第五年毛利 · 百万美元","Year-five GP · USD million")}</p><b>{usd(preview.result.path[4].grossProfit)}</b></div>
      </div>
      <p>WACC {pct(preview.result.input.wacc)}　·　{t("目标毛利率","Target margin")} {pct(preview.result.input.targetGrossMargin)}　·　{t("代回","Repriced")} ${preview.result.repriced.toFixed(4)}</p>
      <p>{preview.result.request.baselineId} · {preview.result.model} · {preview.result.request.version}</p>
      <p><a target="_blank" rel="noreferrer" href={preview.result.quote.sourceUrl}>{t("价格来源","Quote source")} ↗</a>　{preview.result.quote.observedAt}　·　{preview.result.shareBasis}</p>
      {preview.saved && <p>{t("文件中的同行年增速","Peer growth from file")} {pct(preview.saved.peerGrowth)} · {t("包含本地研究笔记","Includes research notes")}</p>}
      {preview.external && <p className="rs-alert">{t("外部文件导入，未在本机重算估值。请核对假设与来源。","External file, valuation not recomputed locally. Check assumptions and source.")}</p>}
      {preview.result.quoteOrigin === "csv" && <p className="rs-alert">{t("用户 CSV 报价，待核查。","CSV quote, verify before using.")}</p>}
      {current && <p className="rs-alert">{t("确认后将替换当前视图，未保存的改动将丢失。现有本地记录保留。","This replaces the current view, discarding unsaved changes. Saved records remain.")}</p>}
      {match === "duplicate" && <p role="status" className="rs-base">{t("本地已有这份结果，可再次查看，不会自动新增记录。","Already saved. Reopening does not duplicate this result.")}</p>}
      {match === "conflict" && <p role="alert" className="rs-alert">{t("同一编号的内容与本地记录不同。只能作为独立副本打开，不沿用旧快照。","ID conflict. Open as an independent copy without the linked snapshot.")}</p>}
      <div className="rs-actions">
        <button type="button" className="btn btn-copper" onClick={accept}>{match === "conflict" ?
          t("打开独立副本","Open independent copy") : t("确认并查看份额","Confirm and view shares")}</button>
        <button type="button" className="btn" onClick={()=>{setPreview(undefined);setHandoff(undefined);if (handoff) replaceUrl(route.state?.active)}}>{t("取消","Cancel")}</button>
      </div>
    </section> : !current ?
      <>
        <div className="rs-intro">
          <p className="rs-kicker">NVDA　/　{t("历史回放","Historical replay")}</p>
          <h2>{t("从股价反推英伟达的毛利份额","From NVIDIA’s price to its share of gross profit")}</h2>
          <p>{t("先锁定研究时点的年报，去估值台求出隐含收入增速，再看同行增长如何改变分母。","Choose public filings, solve for revenue growth, then test peer scenarios.")}</p>
        </div>
        <div className="rs-start">
          <ResearchSetup data={data} initial={selection} resume={point}/>
          <aside>
            <a className="btn rs-demo-link" href={"?example=nvda-fy2025#"+serializeShare(getShare())}>
              {t("直接查看已算示例","View solved example")}　↗
            </a>
            <h3>{t("这次研究怎样往返？","How the desks work together")}</h3>
            <ol>
              <li>{t("选择财年和美东时间。年报晚于截止时点，界面会停在这里。","Choose a cohort and ET cutoff. Later filings stay out.")}</li>
              <li>{t("在估值台核对股价，调整假设，点击“带回利润池”。","Review the price and assumptions in valuation and select Return result.")}</li>
              <li>{t("在这里确认后，调整同行增速，保存研究或导出一页备忘录。","Confirm here, vary peer growth and export a memo.")}</li>
            </ol>
            <p>{t("同源同标签页快速返回限 15 分钟。跨端口或存储受限时，请先下载估值 JSON，再用上方的导入按钮。","Same-tab returns expire after 15 minutes. Use a JSON file across ports or if storage is blocked.")}</p>
          </aside>
        </div>
      </> : null}
    {current && <StudyAnalysis key={instance} current={current} data={data} hidden={!!preview} onSave={onSave}/>}
    {!preview && <section className="rs-archive">
      <div className="rs-section-title"><h3>{t("我的公司研究","My research")}</h3><span>{t("本机保存 · 历史回放","Local · Historical replay")}</span></div>
      {archive.unavailable ? <p>{t("无法访问本机存储，仍可导出文件。","Local storage unavailable. File export still works.")}</p>
        : !archive.list.length && <p>{t("还没有保存的研究。确认结果后可在这里保留不同情景。","No saved cases. Save a scenario after reviewing the result.")}</p>}
      {archive.rejected > 0 && <p className="rs-alert">{archive.rejected} {t("条记录版本不兼容或无法读取，原件已保留。","incompatible records kept untouched.")}</p>}
      {archive.list.map(c=><div className="rs-saved" key={c.id}>
        <div><b>NVDA　·　{c.result.request.date}　/　{t("同行年增","Peer growth")} {pct(c.peerGrowth)}</b>
          <p>WACC {pct(c.result.input.wacc)}　·　{t("隐含增速","Implied growth")} {pct(c.result.growth)}　·　{c.recordedAt.slice(0,16).replace("T"," ")} UTC
            {c.external && t("　·　外部导入"," · Imported")}{c.parentId && t("　·　副本"," · Copy")}</p></div>
        <button type="button" className="btn" onClick={()=>{
          try {open(validate(data,{result:c.result,saved:c,external:c.external,resume:point}))}
          catch(e) {setError(message(e))}
        }}>{t("打开","Open")}</button>
      </div>)}
    </section>}
  </div>
}
