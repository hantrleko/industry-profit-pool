import { useCallback, useEffect, useState, type ReactNode } from "react"
import { ChainContext, type ChainState } from "./chain-state.ts"
import { parseChain } from "./parse.ts"
import { chainDataUrl } from "./site.ts"

export function ChainProvider({ children }: { children: ReactNode }) {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<ChainState>({ status: "loading", retry: () => {} })
  const retry = useCallback(() => {
    setState({ status: "loading", retry })
    setAttempt((value) => value + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetch(chainDataUrl(import.meta.env.BASE_URL), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`数据文件请求失败（HTTP ${response.status}）`)
        return (await response.json()) as unknown
      })
      .then((json) => {
        setState({ status: "ready", data: parseChain(json), retry })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        const message = error instanceof Error ? error.message : "无法读取本地数据文件"
        setState({ status: "error", message, retry })
      })
    return () => controller.abort()
  }, [attempt, retry])

  return <ChainContext.Provider value={state}>{children}</ChainContext.Provider>
}
