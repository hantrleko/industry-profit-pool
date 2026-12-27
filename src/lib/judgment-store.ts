const STORAGE_KEY = "ippl-judgment-inputs-v1"

type Buckets = Record<string, Record<string, string>>

const listeners = new Set<() => void>()
const emptyInputs: Record<string, string> = {}
let buckets: Buckets = readStorage()

function readStorage(): Buckets {
  try {
    if (typeof localStorage === "undefined") return {}
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return {}
    const parsed = JSON.parse(saved) as unknown
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {}
    const next: Buckets = {}
    for (const [id, value] of Object.entries(parsed)) {
      if (!value || typeof value !== "object" || Array.isArray(value)) continue
      const inputs: Record<string, string> = {}
      for (const [key, entry] of Object.entries(value)) {
        if (typeof entry === "string") inputs[key] = entry
      }
      next[id] = inputs
    }
    return next
  } catch {
    return {}
  }
}

function writeStorage() {
  try {
    if (typeof localStorage === "undefined") return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(buckets))
  } catch {
    // The worksheet still lives in memory if the browser refuses storage.
  }
}

function emit() {
  for (const listener of listeners) listener()
}

export function subscribeJudgments(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function judgmentInputs(id: string): Record<string, string> {
  return buckets[id] ?? emptyInputs
}

export function setJudgmentInputs(id: string, inputs: Record<string, string>) {
  buckets = { ...buckets, [id]: inputs }
  writeStorage()
  emit()
}

export function clearJudgmentInputs(id: string) {
  const next = { ...buckets }
  delete next[id]
  buckets = next
  writeStorage()
  emit()
}
