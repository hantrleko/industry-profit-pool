import { batchKey,batchReceipt,batchUrl,checkBatch,checkComparison,type BatchRequest } from "./comparison.ts"
import { checkUpdate,trackFor,trackUrl,type TrackRequest } from "./tracking.ts"
import { ensure,equalRecord,isId,ttl } from "./contract.ts"
import { keepActive,recall,begin,appendUpdate,type Study } from "./comparisonCases.ts"
import { pointForPage,validPoint,valuationAddress,type ReturnPoint } from "./session.ts"

type Pending = {issuedAt:number; request:BatchRequest|TrackRequest; resume:ReturnPoint; previous?:string}
const expired = "返回编号失效、已用或来自其他标签页。可手动导入 JSON。 / Expired or unknown return. Use JSON."
function fresh(time:number,now:number) { return Number.isSafeInteger(time) && now>=time && now-time<ttl }

export function launchBatch(request:BatchRequest|TrackRequest,resume:ReturnPoint=pointForPage(),study?:Study) {
  const root = valuationAddress(new URL(location.href)).href
  const url = request.schema==="industry-request/v2"?batchUrl(root,request):trackUrl(root,request)
  try {
    const issuedAt = Date.now()
    for (let i=sessionStorage.length-1;i>=0;i--) {
      const key = sessionStorage.key(i)
      if (key?.startsWith(batchKey("")) || key?.startsWith(batchReceipt(""))) {
        try { if (!fresh(JSON.parse(sessionStorage.getItem(key)??"null")?.issuedAt,issuedAt)) sessionStorage.removeItem(key) }
        catch { /* unrelated corrupt request */ }
      }
    }
    const previous = study?keepActive(study):undefined
    if (request.schema!=="industry-follow/v1" || previous) {
      // Repricing is explicit. The valuation preview receives only the prior priced paths, never the notebook.
      const seed = request.schema==="industry-request/v2" && study ? study.result : undefined
      sessionStorage.setItem(batchKey(request.id),JSON.stringify({issuedAt,request,resume,previous,seed}))
    }
  } catch { /* Cross-origin and restricted storage use the same JSON fallback. */ }
  location.assign(url)
}

export function pendingBatch(id:string,storage:Storage,now=Date.now()) {
  ensure(isId(id),expired)
  const data = JSON.parse(storage.getItem(batchKey(id))??"null") as Pending
  ensure(data && fresh(data.issuedAt,now) && validPoint(data.resume) && data.request.id===id,expired)
  const r = data.request
  if (r.schema==="industry-request/v2") checkBatch(r)
  else ensure(isId(data.previous) && equalRecord(r,trackFor(r.resultId,r.lang,r.id)))
  return data
}
export function readReturn(token:string,storage:Storage,now=Date.now()) {
  ensure(isId(token),expired)
  const row = JSON.parse(storage.getItem(batchReceipt(token))??"null")
  ensure(row && fresh(row.issuedAt,now) && isId(row.data?.request?.id),expired)
  const pending = pendingBatch(row.data.request.id,storage,now)
  ensure(pending.issuedAt<=row.issuedAt,expired)
  const req = pending.request
  const previous = recall(pending.previous)
  let incoming:Study
  if (req.schema==="industry-request/v2") incoming = begin(checkComparison(row.data,req))
  else {
    ensure(previous && previous.result.resultId===req.resultId,expired)
    incoming = appendUpdate(previous,checkUpdate(row.data,previous.result,req),false)
  }
  return {token,pending,incoming}
}
export function consumeReturn(item:ReturnType<typeof readReturn>,storage:Storage) {
  const current = readReturn(item.token,storage)
  ensure(equalRecord(current,item),"返回内容发生变化，请重新核对 / Result changed")
  storage.removeItem(batchReceipt(item.token))
  storage.removeItem(batchKey(item.pending.request.id))
}
