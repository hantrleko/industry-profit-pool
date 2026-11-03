import { useEffect } from "react"
import { serializeShare } from "../lib/share.ts"
import { useShare } from "../lib/use-share.ts"

/** Keep the fragment aligned with the desk. replaceState does not add history entries. */
export function ShareUrl() {
  const share = useShare()
  useEffect(() => {
    const next = `#${serializeShare(share)}`
    if (location.hash === next) return
    const url = `${location.pathname}${location.search}${next}`
    history.replaceState(history.state, "", url)
  }, [share])
  return null
}
