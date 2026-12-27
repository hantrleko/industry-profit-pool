import { checkComparison, type Comparison } from "./comparison.ts"
import { ensure, equalRecord, isId, keysOnly } from "./contract.ts"
import { checkUpdate, mergeEntries, type Followed, type Update } from "./tracking.ts"

export const studyKey = "ippl-same-day-cases-v2"
export const fileLimit = 4 * 1024 * 1024
export type Study = {
  result:Comparison
  rationale:string
  watch:string
  peerGrowth:number
  external:boolean
  updates:Update[]
}
export type Frozen = Study & { id:string; savedAt:string }
export type Library = { schema:"profit-comparison-backup/v1"; cases:Frozen[] }

export function begin(result:Comparison,external=false):Study {
  return {result:checkComparison(result),rationale:"",watch:"",peerGrowth:.15,external,updates:[]}
}
export function followed(study:Study) {
  return study.updates.reduce<Followed[]>((prior,next)=>mergeEntries(prior,checkUpdate(next,study.result).entries),[])
}
export function appendUpdate(study:Study,update:Update,external:boolean) {
  const old = followed(study)
  const next = mergeEntries(old,checkUpdate(update,study.result).entries)
  ensure(!equalRecord(old,next),"复核记录已存在 / No new review data")
  return {...study,external:external||study.external,updates:[...study.updates,update]}
}
export function checkStudy(raw:unknown):Study {
  const s = raw as Study
  keysOnly(s,["result","rationale","watch","peerGrowth","external","updates"])
  checkComparison(s.result)
  ensure(typeof s.rationale==="string" && s.rationale.length<=3000 && typeof s.watch==="string" &&
    s.watch.length<=3000 && typeof s.external==="boolean" && Number.isFinite(s.peerGrowth) &&
    s.peerGrowth>=0 && s.peerGrowth<=.35 && Array.isArray(s.updates) && s.updates.length<=250)
  followed(s)
  return s
}
export function unpack(item:Frozen):Study {
  const {id,savedAt,...s} = item
  ensure(isId(id) && typeof savedAt==="string" && new Date(savedAt).toISOString()===savedAt)
  return checkStudy(s)
}
function sameContent(a:Study,b:Study) {
  return equalRecord({...a,external:false},{...b,external:false})
}
export function readLibrary(raw:string|null):Library {
  if (raw===null) return {schema:"profit-comparison-backup/v1",cases:[]}
  ensure(raw.length<=fileLimit)
  const data = JSON.parse(raw) as Library
  keysOnly(data,["schema","cases"])
  ensure(data.schema==="profit-comparison-backup/v1" && Array.isArray(data.cases))
  const ids = new Set<string>()
  const results = new Map<string,Comparison>()
  for (const item of data.cases) {
    const {result} = unpack(item)
    ensure(!ids.has(item.id) && (!results.has(result.resultId) || equalRecord(results.get(result.resultId),result)),
      "研究记录重复或编号冲突 / Case or result ID conflict")
    ids.add(item.id)
    results.set(result.resultId,result)
  }
  return data
}
export function loadLibrary() {
  try { return {data:readLibrary(localStorage.getItem(studyKey)),ok:true} }
  catch { return {data:readLibrary(null),ok:false} }
}
function commit(storage:Storage,raw:string|null,data:Library) {
  const text = JSON.stringify(data)
  ensure(new Blob([text]).size<=fileLimit,"研究库已满，请先导出 / Archive limit reached. Export your work.")
  readLibrary(text)
  ensure(storage.getItem(studyKey)===raw,"研究库已更新，请重新核对 / Library changed")
  storage.setItem(studyKey,text)
  return data
}
export function saveStudy(study:Study,storage:Storage=localStorage) {
  checkStudy(study)
  const raw = storage.getItem(studyKey)
  const data = readLibrary(raw)
  const matches = data.cases.filter(c=>c.result.resultId===study.result.resultId)
  ensure(!matches.some(item=>sameContent(unpack(item),study)),"同一份研究已保存 / Already saved")
  for (const c of matches) {
    ensure(equalRecord(c.result,study.result),"估值编号冲突 / Result ID conflict")
    mergeEntries(followed(c),followed(study))
  }
  const item:Frozen = {...study,id:crypto.randomUUID(),savedAt:new Date().toISOString()}
  return commit(storage,raw,{...data,cases:[item,...data.cases]})
}

export function previewRestore(text:string,storage:Storage=localStorage) {
  const incoming = readLibrary(text)
  const raw = storage.getItem(studyKey)
  const current = readLibrary(raw)
  const add: Frozen[] = []
  let duplicates = 0
  for (const item of incoming.cases) {
    const prior = [...current.cases,...add].find(c=>c.id===item.id)
    if (prior) {
      ensure(prior.savedAt===item.savedAt && sameContent(unpack(prior),unpack(item)),
        "同一快照编号内容冲突，保留本地记录 / Snapshot conflict. No changes made.")
      duplicates++
    } else if ([...current.cases,...add].some(c=>sameContent(unpack(c),unpack(item)))) duplicates++
    else add.push({...item,external:true})
  }
  const merged = {...current,cases:[...add,...current.cases]}
  readLibrary(JSON.stringify(merged))
  return {merged,raw,additions:add.length,duplicates}
}
export function restoreCases(review:ReturnType<typeof previewRestore>,storage:Storage=localStorage) {
  ensure(review.additions>0)
  return commit(storage,review.raw,review.merged)
}
const cacheKey = (id:string)=>"ef.compare.active."+id
export function keepActive(data:Study) {
  try {
    const id = crypto.randomUUID()
    sessionStorage.setItem(cacheKey(id),JSON.stringify(checkStudy(data)))
    return id
  } catch { return undefined }
}
export function recall(id:unknown) {
  if (!isId(id)) return
  const data = sessionStorage.getItem(cacheKey(id))
  return data?checkStudy(JSON.parse(data)):undefined
}
