import { createContext } from "react"
import type { ChainFile } from "./types.ts"

export type ChainState =
  | { status: "loading"; retry: () => void }
  | { status: "error"; message: string; retry: () => void }
  | { status: "ready"; data: ChainFile; retry: () => void }

export const ChainContext = createContext<ChainState>({ status: "loading", retry: () => {} })
