export const ONBOARD_STORAGE_KEY = "ippl-onboard-1.7.0"

const DISMISSED = "1"

export type OnboardStore = {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

export function isOnboardDismissed(store: OnboardStore): boolean {
  try {
    return store.getItem(ONBOARD_STORAGE_KEY) === DISMISSED
  } catch {
    return false
  }
}

export function dismissOnboard(store: OnboardStore): void {
  store.setItem(ONBOARD_STORAGE_KEY, DISMISSED)
}

export function reopenOnboard(store: OnboardStore): void {
  store.removeItem(ONBOARD_STORAGE_KEY)
}
