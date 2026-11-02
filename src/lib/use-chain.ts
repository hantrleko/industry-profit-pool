import { useContext } from "react"
import { ChainContext, type ChainState } from "./chain-state.ts"

export function useChain(): ChainState {
  return useContext(ChainContext)
}
