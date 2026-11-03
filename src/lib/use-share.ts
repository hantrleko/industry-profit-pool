import { useSyncExternalStore } from "react"
import { getShare, serializeShare, subscribeShare } from "./share.ts"

export function useShare() {
  return useSyncExternalStore(subscribeShare, getShare, getShare)
}

export function useShareHash(): string {
  const share = useShare()
  const hash = serializeShare(share)
  return hash ? `#${hash}` : ""
}

export function useFold(id: string): boolean {
  return useSyncExternalStore(
    subscribeShare,
    () => getShare().folds.includes(id),
    () => getShare().folds.includes(id),
  )
}
