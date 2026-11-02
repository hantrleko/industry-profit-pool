import type { ScenarioSpec } from "./types.ts"

export function profitIndex(elasticity: number, shockPct: number): number {
  return 100 * (1 + elasticity * (shockPct / 100))
}

export function shockedUsd(observedUsdMillion: number, elasticity: number, shockPct: number): number {
  return observedUsdMillion * (1 + elasticity * (shockPct / 100))
}

export function clampShock(spec: ScenarioSpec, shockPct: number): number {
  const steps = Math.round((shockPct - spec.shockMinPct) / spec.shockStepPct)
  const snapped = spec.shockMinPct + steps * spec.shockStepPct
  return Math.min(spec.shockMaxPct, Math.max(spec.shockMinPct, snapped))
}
