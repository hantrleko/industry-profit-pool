// User-initiated Windows launcher. Reuse a running local pair, never take over another port.
import { execFile } from "node:child_process"
import { serve } from "./serve-research.mjs"
const root = "http://127.0.0.1:43124"
const entry = root+(process.env.RESEARCH_VIEW==="valuation"
  ? "/company-valuation-implied-expectations/?page=rolling"
  : "/industry-profit-pool/expectations/rolling")
const state = await fetch(root+"/research-health",{signal:AbortSignal.timeout(1500),redirect:"error"})
  .then(r=>r.text()).catch(()=>null)
if (state !== null && state !== "research-desk-v1-combined") throw new Error("Port 43124 is occupied.")
if (state !== null) {
  const endpoint = await fetch(root+"/research-api/rolling",{
    headers:{"X-Research-Desk":"rolling-v1"},signal:AbortSignal.timeout(5000),redirect:"error"
  })
  if (!endpoint.ok || !endpoint.headers.get("content-type")?.includes("application/json")) {
    throw new Error("The earlier desk is running. Close its terminal, then run Start-Research.cmd again.")
  }
}
if (state === null) {
  await serve(43124)
  console.log("Keep this window open while using the desks. Ctrl+C stops this server.")
}
if (process.platform === "win32" && process.env.RESEARCH_NO_BROWSER!=="1") execFile("explorer.exe",[entry],{windowsHide:true})
else console.log(entry)
