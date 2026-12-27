import {
  checkResult, ensure, equalRecord, isId, keysOnly, resolveCohort, type StudyResult,
} from "./contract.ts"
import { validPoint, type ReturnPoint } from "./session.ts"

const prefix = "ippl.research.case.v1."
const activeKey = (id: string) => "ippl.research.active.v1." + id
export const maxFile = 64 * 1024
export const initialNotes = { peerGrowth: .15, thesis: "", check: "" }
export type Notes = typeof initialNotes
export type Current = { result: StudyResult; external: boolean; resume?: ReturnPoint; saved?: ResearchCase }

function membersOf(result: StudyResult) {
  return resolveCohort(result.request).rows.map(({id,baselineId,fy,end,grossProfit}) => ({id,baselineId,fy,end,grossProfit}))
}

export type ResearchCase = Notes & {
  schema: "industry-case/v1"
  id: string
  parentId: string | null
  recordedAt: string
  external: boolean
  result: StudyResult
  members: ReturnType<typeof membersOf>
}

export function makeCase(current: Current, notes: Notes): ResearchCase {
  return checkCase({
    schema: "industry-case/v1", id:crypto.randomUUID(), parentId:current.saved?.id ?? null,
    recordedAt:new Date().toISOString(), external:current.external, result:current.result,
    members:membersOf(current.result), peerGrowth: notes.peerGrowth, thesis: notes.thesis.trim(), check:notes.check.trim(),
  })
}

export function checkCase(raw: unknown): ResearchCase {
  const c = raw as ResearchCase
  keysOnly(c,["schema","id","parentId","recordedAt","external","result","members","peerGrowth","thesis","check"])
  ensure(c.schema === "industry-case/v1" && isId(c.id) && (c.parentId === null || (isId(c.parentId) && c.parentId !== c.id)))
  ensure(typeof c.recordedAt === "string" && new Date(c.recordedAt).toISOString() === c.recordedAt &&
    typeof c.external === "boolean" && Number.isFinite(c.peerGrowth) && c.peerGrowth >= 0 && c.peerGrowth <= .35)
  ensure([c.thesis,c.check].every(note => typeof note === "string" && note.length <= 180 && !note.includes("\0")))
  ensure(equalRecord(c.members,membersOf(checkResult(c.result))),"记录中的同行或毛利不符 / Inconsistent peers")
  return c
}

export function parseFile(body: string): Current {
  ensure(new TextEncoder().encode(body).byteLength <= maxFile,"文件超过 64 KB / File exceeds 64 KB")
  const raw = JSON.parse(body.replace(/^\uFEFF/,""))
  if (raw?.schema === "industry-case/v1") {
    const saved = checkCase(raw)
    return { result:saved.result, saved, external:true }
  }
  return { result:checkResult(raw), external:true }
}

export function readCases(storage: Storage) {
  const list: ResearchCase[] = []
  let rejected = 0
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i)
    if (!key?.startsWith(prefix)) continue
    try {
      const c = checkCase(JSON.parse(storage.getItem(key) || "null"))
      ensure(prefix + c.id === key)
      list.push(c)
    } catch {
      // Preserve unreadable or previous-version records instead of rewriting them on startup.
      rejected++
    }
  }
  return { list:list.sort((a,b) => b.recordedAt.localeCompare(a.recordedAt)), rejected }
}

export function loadCases() {
  try { return { ...readCases(localStorage), unavailable:false } }
  catch { return { list:[] as ResearchCase[], rejected:0, unavailable:true } }
}

export function matchCase(list: ResearchCase[], item: Current) {
  const sameId = list.find(c => c.id === item.saved?.id)
  const sameResult = list.find(c => c.result.resultId === item.result.resultId)
  if (sameId && !equalRecord(sameId,item.saved) || sameResult && !equalRecord(sameResult.result,item.result)) return "conflict"
  if (sameId || sameResult && !item.saved) return "duplicate"
  return "new"
}

export function saveCase(c: ResearchCase,storage: Storage) {
  checkCase(c)
  const key = prefix + c.id
  ensure(storage.getItem(key) === null,"研究编号重复 / Duplicate case ID")
  const { list } = readCases(storage)
  ensure(matchCase(list,{ saved:c,result:c.result,external:c.external }) !== "conflict",
    "结果编号与旧内容冲突，请作为独立副本导入。 / Result ID conflict.")
  ensure(!list.some(x => equalRecord(x.result,c.result) && x.thesis === c.thesis && x.check === c.check &&
    x.peerGrowth === c.peerGrowth),"此情景已保存，请在下方打开，或调整后另存。 / Scenario already saved.")
  storage.setItem(key,JSON.stringify(c))
}

// Remember an accepted result in this tab only. No note, thesis or price is put in the URL.
export function remember(current: Current) {
  const key = crypto.randomUUID()
  try {
    sessionStorage.setItem(activeKey(key),JSON.stringify(current))
    return key
  } catch { return undefined }
}

export function recover(key: unknown): Current | undefined {
  if (!isId(key)) return
  const item = JSON.parse(sessionStorage.getItem(activeKey(key)) || "null")
  ensure(item && typeof item.external === "boolean","结果已失效，请重新导入。 / Import the result again.")
  checkResult(item.result)
  if (item.resume) ensure(validPoint(item.resume))
  if (item.saved) ensure(equalRecord(checkCase(item.saved).result,item.result))
  return item
}
