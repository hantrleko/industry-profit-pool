import type { Locale } from "./locale.ts"
import type { ScenarioSpec } from "./types.ts"

export function profitIndex(elasticity: number, shockPct: number): number {
  return 100 * (1 + elasticity * (shockPct / 100))
}

export function shockedUsd(observedUsdMillion: number, elasticity: number, shockPct: number): number {
  return observedUsdMillion * (1 + elasticity * (shockPct / 100))
}

/** Slider announcement: the formatted percent, then observed or scenario. The number itself is not translated. */
export function shockValueText(shockPct: number, formatted: string, locale: Locale): string {
  if (shockPct === 0) return locale === "en" ? `${formatted}, same as observed` : `${formatted}，与观察值相同`
  return locale === "en" ? `${formatted}, scenario, not observed` : `${formatted}，情景，不是观察值`
}

export function clampShock(spec: ScenarioSpec, shockPct: number): number {
  const steps = Math.round((shockPct - spec.shockMinPct) / spec.shockStepPct)
  const snapped = spec.shockMinPct + steps * spec.shockStepPct
  return Math.min(spec.shockMaxPct, Math.max(spec.shockMinPct, snapped))
}
