import { createContext } from "react"
import type { ChainFile } from "./types.ts"

export type ChainState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: ChainFile }

export const ChainContext = createContext<ChainState>({ status: "loading" })
