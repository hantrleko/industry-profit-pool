import { useEffect, useState, type ReactNode } from "react"
import { ChainContext, type ChainState } from "./chain-state.ts"
import { parseChain } from "./parse.ts"

export function ChainProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ChainState>({ status: "loading" })

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${import.meta.env.BASE_URL}data/semiconductor.json`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`本地资料返回 HTTP ${response.status}`)
        return (await response.json()) as unknown
      })
      .then((json) => {
        setState({ status: "ready", data: parseChain(json) })
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        const message = error instanceof Error ? error.message : "无法读取本地资料"
        setState({ status: "error", message })
      })
    return () => controller.abort()
  }, [])

  return <ChainContext.Provider value={state}>{children}</ChainContext.Provider>
}
