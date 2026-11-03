import { useEffect } from "react"
import { settleShare } from "../lib/share.ts"
import { useShare } from "../lib/use-share.ts"
import type { ChainFile } from "../lib/types.ts"

/** After the fixture loads, snap the shock to the slider and let a named pack win. */
export function FixtureShare({ data }: { data: ChainFile }) {
  const share = useShare()
  useEffect(() => {
    settleShare(data.scenario)
  }, [data, share.shock, share.pack])
  return null
}
