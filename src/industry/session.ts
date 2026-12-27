import {
  checkRequest, checkResult, ensure, isId, receiptKey, requestKey, requestUrl, ttl,
  type Selection, type StudyRequest, type StudyResult,
} from "./contract.ts"
import { getShare, serializeShare } from "../lib/share.ts"

export type YearChoice = "latest" | 2023 | 2024 | 2025
export type ReturnPoint = { hash: string; scroll: number; year: YearChoice; lens: "profit" | "revenue"; drawer: boolean; companyId?: "nvda"|"amd"|"avgo" }
export type Pending = { issuedAt: number; request: StudyRequest; resume: ReturnPoint }
export type Handoff = { pending: Pending; result: StudyResult; receipt: string }

export function valuationAddress(current: URL) {
  const url = new URL("/company-valuation-implied-expectations/",current.origin)
  if (["127.0.0.1","localhost","[::1]"].includes(current.hostname) && current.port === "43123") {
    url.port = "5176"
    url.pathname = "/"
  }
  return url
}

export function pointForPage(drawer = false, year: YearChoice = "latest", lens: ReturnPoint["lens"] = "profit"): ReturnPoint {
  return { hash: serializeShare(getShare()), scroll: Math.round(window.scrollY), year, lens, drawer }
}

export function validPoint(point: ReturnPoint | undefined): point is ReturnPoint {
  return !!point && typeof point.hash === "string" && point.hash.length < 8192 &&
    ["profit","revenue"].includes(point.lens) && ["latest",2023,2024,2025].includes(point.year) &&
    (point.companyId === undefined || ["nvda","amd","avgo"].includes(point.companyId)) && typeof point.drawer === "boolean" && Number.isFinite(point.scroll) && point.scroll >= 0
}

function fresh(issuedAt: number, now: number) {
  return Number.isSafeInteger(issuedAt) && now >= issuedAt && now - issuedAt < ttl
}

function removeExpired(storage: Storage, now: number) {
  for (let i = storage.length-1; i >= 0; i--) {
    const key = storage.key(i)
    if (!key || !(key.startsWith(requestKey("")) || key.startsWith(receiptKey("")))) continue
    try {
      if (!fresh(JSON.parse(storage.getItem(key) || "null")?.issuedAt,now)) storage.removeItem(key)
    } catch { /* A corrupt record must not prevent independent requests. */ }
  }
}

export function launchStudy(request: StudyRequest, resume: ReturnPoint) {
  const href = requestUrl(valuationAddress(new URL(location.href)).href, checkRequest(request))
  try {
    const issuedAt = Date.now()
    removeExpired(sessionStorage,issuedAt)
    sessionStorage.setItem(requestKey(request.id), JSON.stringify({ issuedAt, request, resume }))
  } catch { /* The destination still offers a JSON download without session storage. */ }
  location.assign(href)
}

const expired = "返回编号已过期、已使用或来自其他标签页。可导入估值 JSON。 / Expired or unknown return. Import JSON."

export function readPending(id: string, storage: Storage, now = Date.now()): Pending {
  ensure(isId(id),expired)
  const row = JSON.parse(storage.getItem(requestKey(id)) || "null") as Pending
  ensure(row && fresh(row.issuedAt,now) && validPoint(row.resume),expired)
  const request = checkRequest(row.request)
  ensure(request.id === id,expired)
  return { issuedAt:row.issuedAt, request, resume:row.resume }
}

// Read-only until the user accepts, including on React StrictMode's second render.
export function readHandoff(token: string, storage: Storage, now = Date.now()): Handoff {
  ensure(isId(token),expired)
  const row = JSON.parse(storage.getItem(receiptKey(token)) || "null")
  ensure(row && fresh(row.issuedAt,now) && isId(row.result?.request?.id),expired)
  const pending = readPending(row.result.request.id,storage,now)
  ensure(pending.issuedAt <= row.issuedAt,expired)
  return { pending, result:checkResult(row.result,pending.request), receipt:token }
}

export function consume(handoff: Handoff, storage: Storage) {
  const current = readHandoff(handoff.receipt,storage)
  ensure(JSON.stringify(current) === JSON.stringify(handoff),"预览后结果发生变化，请重新核对。 / Result changed.")
  storage.removeItem(receiptKey(current.receipt))
  storage.removeItem(requestKey(current.pending.request.id))
}

export function selectionOf({axis,date,time}: Selection): Selection {
  return { axis, date, time }
}
