// Serve indexed production files plus the same-origin, fixed-operation rolling API on loopback.
import { rollingApi } from "./rolling-api.mjs"
import { createServer } from "node:http"
import { readFile, readdir } from "node:fs/promises"
import { existsSync } from "node:fs"
import { resolve, extname } from "node:path"
import { fileURLToPath } from "node:url"

const repo = fileURLToPath(new URL("../",import.meta.url))
const industry = resolve(repo,"dist")
const valuation = resolve(process.env.VALUATION_REPO || resolve(repo,"../company-valuation-implied-expectations"),"dist")
const poolPath = "/industry-profit-pool/"
const valuationPath = "/company-valuation-implied-expectations/"
const host = "127.0.0.1"
const extensions = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".json":"application/json; charset=utf-8", ".woff":"font/woff", ".woff2":"font/woff2", ".svg":"image/svg+xml",
  ".png":"image/png", ".jpg":"image/jpeg", ".ico":"image/x-icon", ".webp":"image/webp",
  ".csv":"text/csv; charset=utf-8", ".md":"text/markdown; charset=utf-8", ".txt":"text/plain; charset=utf-8",
  ".webmanifest":"application/manifest+json",
}
const pages = ["","timeline","scenario","report","judgments","expectations","expectations/compare","expectations/rolling"]
async function index(root,base,files) {
  for (const entry of await readdir(root,{withFileTypes:true})) {
    const path = resolve(root,entry.name)
    if (entry.isDirectory()) await index(path,base+entry.name+"/",files)
    if (entry.isFile() && extensions[extname(path)]) files.set(base+entry.name,path)
  }
}
export async function serve(port,mode = "combined") {
  const files = new Map()
  const home = mode === "valuation" ? "/" : poolPath
  if (mode !== "valuation") {
    if (!existsSync(resolve(industry,"index.html"))) throw new Error("Build the industry desk first.")
    await index(industry,poolPath,files)
    for (const page of pages) {
      files.set(poolPath+page,resolve(industry,"index.html"))
      if (page) files.set(poolPath+page+"/",resolve(industry,"index.html"))
    }
  }
  if (mode !== "pool") {
    if (!existsSync(resolve(valuation,"index.html"))) throw new Error("Build the valuation desk first.")
    const base = mode === "valuation" ? "/" : valuationPath
    await index(valuation,base,files)
    files.set(base,resolve(valuation,"index.html"))
  }
  const update = rollingApi(resolve(valuation,".."))
  const server = createServer(async (req,res)=>{
    const path = req.url.split("?")[0]
    res.setHeader("Cache-Control","no-store")
    res.setHeader("X-Content-Type-Options","nosniff")
    res.setHeader("Referrer-Policy","no-referrer")
    if (![host+":"+port,"localhost:"+port].includes(req.headers.host)) return res.writeHead(400).end()
    if (mode==="combined" && path.startsWith("/research-api/rolling")) return update(req,res,path)
    if (!["GET","HEAD"].includes(req.method)) return res.writeHead(405).end()
    if (path === "/research-health") return res.writeHead(200,{"Content-Type":"text/plain"}).end("research-desk-v1-"+mode)
    if (path === "/" && home !== "/") return res.writeHead(302,{Location:home+"expectations/rolling"}).end()
    if (!files.has(path) && files.has(path+"/")) return res.writeHead(302,{Location:path+"/"+req.url.slice(path.length)}).end()
    const file = files.get(path)
    if (!file) return res.writeHead(404).end("Not found")
    try {
      const body = await readFile(file)
      res.writeHead(200,{"Content-Type":extensions[extname(file)],"Content-Length":body.length})
      res.end(req.method === "HEAD" ? undefined : body)
    } catch { res.writeHead(404).end("Rebuild and restart the desk.") }
  })
  await new Promise((accept,reject)=> {
    server.once("error",reject)
    server.listen(port,host,accept)
  })
  console.log(`${mode} · http://${host}:${port}${home}${mode === "valuation" ? "" : "expectations/rolling"}`)
  return server
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--split")) {
    const pool = await serve(43123,"pool")
    try { await serve(5176,"valuation") } catch (e) { pool.close(); throw e }
  } else {
    await serve(Number(process.env.RESEARCH_PORT || 43124))
  }
}
