// The two desks share this loopback-only API. A refresh can only call fixed programs with fixed inputs.
import { execFile } from "node:child_process"
import { homedir } from "node:os"
import { resolve } from "node:path"
import { readdir, readFile } from "node:fs/promises"

const archive = () => resolve(process.env.US3_HISTORY_DIR ||
  resolve(process.env.LOCALAPPDATA || resolve(homedir(),".cache"),"EugeneFinance","rolling-us3","history-v1"))

function run(program,args,cwd,input="",extra={}) {
  return new Promise((accept,reject)=>{
    const child=execFile(program,args,{cwd,windowsHide:true,timeout:160000,maxBuffer:2_000_000,
      encoding:"utf8",env:{...process.env,...extra}},(error,stdout)=>{
      try {
        const value=JSON.parse(stdout)
        if (!error && value && !value.error) return accept(value)
        if (typeof value.error==="string") return reject(new Error(value.error.slice(0,500)))
      } catch { /* Never return subprocess logs, user paths, user agents or credentials. */ }
      const message = program===process.execPath
        ? "三家公司校验、反解或本机归档未通过。保留原版本。"
        : error?.killed ? "公开来源读取超时，请稍后重试。" : "财报读取失败，请核对 Python 3.11+ 与 PDF 读取组件。"
      reject(new Error(message))
    })
    child.stdin.on("error",()=>{}).end(input)
  })
}
async function history() {
  const folder=archive()
  let files=[]
  try { files=await readdir(folder,{withFileTypes:true}) }
  catch(e) { if(e.code!=="ENOENT") throw e }
  const records=[]
  let rejected=0
  for(const file of files) {
    if (!file.isFile() || !/^(reviewed|20\d\d-\d\d-\d\d-[a-f0-9]{64})\.json$/.test(file.name)) continue
    try {
      const {record}=JSON.parse(await readFile(resolve(folder,file.name),"utf8"))
      if (record?.id+".json"!==file.name || !record.packet) throw new Error()
      records.push(record)
    } catch { rejected++ }
  }
  return {records,rejected,secReady:!!process.env.SEC_USER_AGENT?.includes("@")}
}
export function rollingApi(valuationRoot) {
  let running=false
  return async function handler(req,res,path) {
    const json=(status,v)=>res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"}).end(JSON.stringify(v))
    const expected="http://"+req.headers.host
    if(req.headers["x-research-desk"]!=="rolling-v1" || (req.headers.origin && req.headers.origin!==expected) ||
       (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"]!=="same-origin")) return json(403,{error:"Local desk only"})
    if(path==="/research-api/rolling" && req.method==="GET") {
      try { return json(200,await history()) } catch { return json(500,{error:"无法读取本机研究目录。"}) }
    }
    const providers = {"/research-api/rolling/refresh":"public","/research-api/rolling/sec":"sec"}
    if (!Object.hasOwn(providers,path)) return json(404,{error:"Not found"})
    if(req.method!=="POST") return json(405,{error:"POST required"})
    if(req.headers.origin!==expected || req.headers["transfer-encoding"] ||
         Number(req.headers["content-length"]||0)!==0) return json(403,{error:"Empty same-origin request required"})
    const provider=providers[path]
    if(provider==="sec" && !process.env.SEC_USER_AGENT?.includes("@"))
      return json(409,{error:"仅 SEC 直连需预先配置本机 SEC_USER_AGENT。可使用公开财报。"})
    if(running) return json(409,{error:"另一窗口正在刷新，请稍后查看历史。"})
    running=true
    try {
      const packet=await run(process.env.RESEARCH_PYTHON || (process.platform==="win32"?"python":"python3"),
        ["-B","-X","utf8","scripts/rolling_update.py","--provider",provider],valuationRoot)
      const result=await run(process.execPath,["--import","tsx","scripts/commit-rolling.ts"],valuationRoot,
        JSON.stringify(packet),{US3_HISTORY_DIR:archive()})
      return json(200,result)
    } catch(e) { return json(422,{error:e.message}) }
    finally { running=false }
  }
}
