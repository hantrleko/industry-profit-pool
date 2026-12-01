import type { Locale } from "./locale.ts"
import type { ScenarioSpec } from "./types.ts"

export function profitIndex(elasticity: number, shockPct: number): number {
  return 100 * (1 + elasticity * (shockPct / 100))
}

export function shockedUsd(observedUsdMillion: number, elasticity: number, shockPct: number): number {
  return observedUsdMillion * (1 + elasticity * (shockPct / 100))
}

/** Slider announcement: the formatted percent, then actual or scenario. The number itself is not translated. */
export function shockValueText(shockPct: number, formatted: string, locale: Locale): string {
  if (shockPct === 0) return locale === "en" ? `${formatted}, matches reported actuals` : `${formatted}，等于财报实际值`
  return locale === "en" ? `${formatted}, scenario simulation` : `${formatted}，情景测算值`
}

export function clampShock(spec: ScenarioSpec, shockPct: number): number {
  const steps = Math.round((shockPct - spec.shockMinPct) / spec.shockStepPct)
  const snapped = spec.shockMinPct + steps * spec.shockStepPct
  return Math.min(spec.shockMaxPct, Math.max(spec.shockMinPct, snapped))
}
