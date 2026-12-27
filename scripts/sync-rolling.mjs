// The valuation desk owns the common calculations, UI, reference packet and guide.
import { readdirSync, readFileSync, mkdirSync, writeFileSync } from "node:fs"
import { dirname, resolve } from "node:path"

const owner=resolve(process.env.VALUATION_REPO||"../company-valuation-implied-expectations")
const source="src/rolling"
const extensions=/\.(?:ts|tsx|css|json)$/
const files=readdirSync(resolve(owner,source)).filter(f=>extensions.test(f))
const write=process.argv.includes("--write")
const read=path=>readFileSync(path,"utf8").replace(/\r\n/g,"\n")
for(const name of [...files.map(f=>source+"/"+f),"docs/rolling-study.md","scripts/update-online.mjs","Update-Online.cmd"]) {
  const raw=read(resolve(owner,name))
  if(write) {
    mkdirSync(dirname(name),{recursive:true})
    writeFileSync(name,name.endsWith(".cmd")?raw.replace(/\n/g,"\r\n"):raw)
  } else if(read(name)!==raw) throw new Error("Rolling desk source mismatch: "+name)
}
for(const name of readdirSync(source)) {
  if(extensions.test(name) && !files.includes(name)) throw new Error("Review extra rolling file: "+name)
}
console.log("Checked shared rolling files:",files.length,"plus online launcher and guide")
