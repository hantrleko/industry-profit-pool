/** Fixed index window so a +30% shock at the largest elasticity (1.7 → 151) still sits on the track. 100 is the center. */
const INDEX_LO = 40
const INDEX_HI = 160

const SHOCK_LO = -30
const SHOCK_HI = 30

export function trackSpan(value: number, lo: number, hi: number, origin: number): { start: number; end: number } {
  const pos = (item: number) => {
    const clamped = Math.min(hi, Math.max(lo, item))
    return ((clamped - lo) / (hi - lo)) * 100
  }
  const base = pos(origin)
  const tip = pos(value)
  return { start: Math.min(base, tip), end: Math.max(base, tip) }
}

export function indexSpan(index: number): { start: number; end: number } {
  return trackSpan(index, INDEX_LO, INDEX_HI, 100)
}

export function shockSpan(shockPct: number): { start: number; end: number } {
  return trackSpan(shockPct, SHOCK_LO, SHOCK_HI, 0)
}
