import { describe, expect, it } from "vitest"
import { dismissOnboard, isOnboardDismissed, ONBOARD_STORAGE_KEY, reopenOnboard, type OnboardStore } from "./onboarding.ts"

function memoryStore(): OnboardStore {
  const data = new Map<string, string>()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

describe("first-visit guide", () => {
  it("uses a versioned key and stays closed only after dismiss", () => {
    expect(ONBOARD_STORAGE_KEY).toBe("ippl-onboard-1.7.0")
    const store = memoryStore()
    expect(isOnboardDismissed(store)).toBe(false)
    dismissOnboard(store)
    expect(store.getItem(ONBOARD_STORAGE_KEY)).toBe("1")
    expect(isOnboardDismissed(store)).toBe(true)
    reopenOnboard(store)
    expect(isOnboardDismissed(store)).toBe(false)
  })

  it("treats a broken store as not dismissed", () => {
    const broken: OnboardStore = {
      getItem: () => {
        throw new Error("blocked")
      },
      setItem: () => {},
      removeItem: () => {},
    }
    expect(isOnboardDismissed(broken)).toBe(false)
  })
})
