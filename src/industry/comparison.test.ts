import { quoteSource } from "./quoteSource.ts"
import { readFileSync } from "node:fs"
import { describe,it,expect } from "vitest"
import { assumptionLabel,comparableStudy } from "../lib/studyComparison.ts"
import { auditCohort,labels,pct } from "../lib/impliedPool.ts"
import { annualReview,annualCheckCSV } from "../lib/annualReview.ts"
import { commonRates } from "../lib/commonRates.ts"
import { biggestMove,comparePool,peerScenario } from "../lib/comparisonPool.ts"
import { parseChain } from "../lib/parse.ts"
import { example,ttl } from "./contract.ts"
import { batchFor,batchKey,batchReceipt,batchUrl,checkComparison,quotesFor,readBatchLink,tickers } from "./comparison.ts"
import { consumeReturn,readReturn } from "./batchSession.ts"
import { appendUpdate,begin,followed,previewRestore,restoreCases,saveStudy,studyKey } from "./comparisonCases.ts"
import { checkUpdate,trackFor,mergeEntries,type Followed,type Update } from "./tracking.ts"
import { comparisonMemo,studyCSV } from "./comparisonExport.ts"
import demo from "./us3-example.json"

const data = parseChain(JSON.parse(readFileSync("public/data/semiconductor.json","utf8")))
const result = checkComparison(demo)
const study = begin(result)
const pool = comparePool(data,result)
const uuid = ()=>crypto.randomUUID()
function memory() {
  const m = new Map<string,string>()
  return {
    get length(){return m.size}, key:(i:number)=>[...m.keys()][i]??null,
    clear:()=>m.clear(),getItem:(k:string)=>m.get(k)??null,
    setItem:(k:string,v:string)=>{m.set(k,v)},removeItem:(k:string)=>{m.delete(k)},
  } satisfies Storage
}

describe("One research instant across the desks",()=>{
  it("round-trips signed-off public options and rejects query collisions",()=>{
    for (const id of [...tickers,"all"] as const) {
      const r = batchFor(example,uuid(),"en",id)
      const url = batchUrl("http://localhost:5176/",r)
      expect(readBatchLink(url)).toEqual(r)
      for (const bad of [url+"&ipp=2",url+"&notes=abc",url.replace("2025-02-27","2025-02-26"),url.replace("valuation","timeline"),url.replace("ticker=","ticker=X")])
        expect(()=>readBatchLink(bad)).toThrow()
    }
  })
  it("never moves a close to 15:59 or shows a later annual",()=>{
    const earlier={...example,time:"15:59"}
    for (const id of tickers) expect(quotesFor(earlier,id)).toHaveLength(0)
    expect(auditCohort(data,{...example,date:"2025-02-26"}).complete).toBe(false)
    expect(()=>batchFor({...example,axis:2025},uuid(),"zh")).toThrow()
    expect(quotesFor(example,"amd")[0].price).toBe(99.51)
    expect(quotesFor(example,"avgo")[0].price).toBe(197.8)
  })
  it("retains all three denominators across six horizons and independently rounded displays",()=>{
    const years = pool.years!
    expect(years).toHaveLength(6)
    for (const row of years) {
      expect(row.members.map(m=>m.id)).toEqual(tickers)
      expect(row.members.reduce((s,m)=>s+m.share,0)).toBeCloseTo(1,12)
      expect(row.total).toBe(row.members.reduce((s,m)=>s+m.grossProfit,0))
    }
    expect(years[0].total).toBe(143092)
    expect(years[5].total).toBeCloseTo(422277.209389,5)
    expect(years[0].members.map(m=>pct(m.share))).toEqual(["68.39%","8.89%","22.72%"])
    expect(years[5].members.map(m=>pct(m.share))).toEqual(["64.12%","7.10%","28.79%"])
    expect(biggestMove(years).id).toBe("avgo")
    expect(()=>peerScenario(pool,result.runs[0],.15)).toThrow()
  })
  it("only displays matched common-rate cases and uses annual equity/EV proxies",()=>{
    const rates=commonRates(data,pool)
    expect(rates.map(c=>c.wacc)).toEqual([.082,.092,.102])
    expect(rates[1].shares.map(s=>pct(s))).toEqual(["63.70%","6.70%","29.60%"])
    expect(pool.priced.map(x=>x.evSales.toFixed(2))).toEqual(["22.27","6.13","19.10"])
    expect(pool.priced.map(x=>x.evGross.toFixed(2))).toEqual(["29.70","12.42","30.30"])
    const other=structuredClone(result)
    other.runs[1].quoteOrigin="csv"
    expect(commonRates(data,comparePool(data,other))).toEqual([])
  })
  it("waits for all adjacent annuals and separates the first-year hindsight gap from forecast scores",()=>{
    expect(annualReview(data,pool,{axis:2025,date:"2026-02-25",time:"16:00"})).toBeNull()
    const later=annualReview(data,pool)!
    expect(later.items.map(m=>pct(m.actualShare))).toEqual(["71.74%","8.02%","20.24%"])
    expect(later.total).toBe(213909)
    expect(later.modelTotal).toBeCloseTo(180760.772134,5)
    for (const m of later.items) expect(m.salesEffect+m.marginEffect).toBeCloseTo(m.gpGap,7)
    expect(annualCheckCSV(later).trim().split("\r\n").slice(1).every(l=>l.endsWith(",NO"))).toBe(true)
    expect(pool.years![0].total).toBe(143092)
    expect(followed(study)).toHaveLength(0)
  })
  it("does not shrink a denominator after missing prices",()=>{
    const pair = {...result,runs:result.runs.slice(0,2),blocked:[{id:"avgo" as const,reason:"quote" as const}]}
    const partial = comparePool(data,pair)
    expect(partial.years).toBeNull()
    expect(partial.priced[1].baseShare).toBe(12725/143092)
    for(const run of result.runs) {
      const request = batchFor(example,uuid(),"zh",run.id)
      const single = comparePool(data,{...result,runs:[run],request})
      expect(single.years).toBeNull()
      const steady = peerScenario(single,run,single.priced[0].grossCagr)!
      expect(steady[0].share).toBeCloseTo(steady[5].share,12)
      expect(steady[0].total).toBe(143092)
    }
  })
  it("rejects wrong date, price, split, member, arithmetic, version, clock and partial archives",()=>{
    for(const edit of [
      (x:typeof result)=>x.runs.pop(),
      (x:typeof result)=>x.runs[1]=x.runs[2],
      (x:typeof result)=>x.runs[1].price++,
      (x:typeof result)=>x.runs[1].quote.price++,
      (x:typeof result)=>x.runs[1].quote.sourceUrl="https://example.com/",
      (x:typeof result)=>x.runs[2].quote.shareBasis="post-June-2024-split",
      (x:typeof result)=>x.runs[2].path[4].grossProfit++,
      (x:typeof result)=>x.runs[2].baselineId=x.runs[0].baselineId,
      (x:typeof result)=>x.request.tape="other",
      (x:typeof result)=>x.request.date="2025-02-28",
      (x:typeof result)=>x.runs[0].snapshotId=uuid(),
      (x:typeof result)=>{x.runs[1].quoteOrigin="csv";x.runs[1].quote.observedAt="2025-02-27T20:59:00Z"},
    ]) {
      const v=structuredClone(result);edit(v)
      expect(()=>checkComparison(v)).toThrow()
    }
  })
  it("consumes one matching receipt only after preview and rejects other tabs or expired IDs",()=>{
    const now = Date.now()
    const storage = memory()
    const token = uuid()
    const resume = {drawer:true,hash:"l=zh",scroll:130,year:2024,lens:"profit",companyId:"avgo"}
    storage.setItem(batchKey(result.request.id),JSON.stringify({issuedAt:now-5,request:result.request,resume}))
    storage.setItem(batchReceipt(token),JSON.stringify({issuedAt:now,data:result}))
    const pending = readReturn(token,storage,now)
    expect(pending.pending.resume).toEqual(resume)
    expect(()=>readReturn(token,memory(),now)).toThrow()
    expect(()=>readReturn(token,storage,now+ttl)).toThrow()
    consumeReturn(pending,storage)
    expect(()=>readReturn(token,storage)).toThrow()
  })
  it("exports raw rows with the correct common denominator and separates later disclosures",()=>{
    const csv = studyCSV(pool).trim().split("\r\n")
    expect(csv).toHaveLength(19)
    expect(csv[6].split(",")[19]).toBe(String(pool.years![5].total))
    const memo = comparisonMemo(pool,study,zh=>zh)
    expect(memo).toContain("28.79%")
    expect(memo).not.toContain("2025-05-28")
    expect(memo).toContain("0001730168-24-000139")
  })
})
describe("Versioned follow-up",()=>{
  it("merges backups explicitly and blocks drift and ID conflicts",()=>{
    const a=memory(),b=memory()
    saveStudy(study,a)
    expect(()=>saveStudy(study,a)).toThrow()
    saveStudy({...study,watch:"gross margin"},a)
    const raw = a.getItem(studyKey)!
    const plan = previewRestore(raw,b)
    expect(plan.additions).toBe(2)
    expect(b.getItem(studyKey)).toBeNull()
    b.setItem(studyKey,"changed")
    expect(()=>restoreCases(plan,b)).toThrow()
    b.removeItem(studyKey)
    expect(restoreCases(plan,b).cases[0].external).toBe(true)
    expect(previewRestore(raw,b).duplicates).toBe(2)
    expect(()=>previewRestore(raw.replace("gross margin","other"),b)).toThrow()
  })
  it("binds updates to matching snapshots and rejects overwritten evidence",()=>{
    const batch = {...result,runs:result.runs.map(r=>({...r,snapshotId:uuid()}))}
    const item:Followed = {companyId:"amd",snapshotId:batch.runs[1].snapshotId,id:uuid(),metric:"GAAP gross margin",
      lower:45,upper:55,unit:"%",period:"2027-03-27",frozenAt:"2027-01-01T00:00:00Z",deadline:"2027-04-01T00:00:00Z",
      outcome:"pending",evidence:[],reviews:[],firstPublishedAt:null}
    const packet:Update = {schema:"industry-review/v1",request:trackFor(result.resultId,"zh",uuid()),
      createdAt:"2027-06-01T00:00:00Z",entries:[item]}
    const prior = appendUpdate(begin(batch),packet,false)
    expect(()=>appendUpdate(prior,packet,false)).toThrow()
    expect(()=>checkUpdate(packet,result)).toThrow()
    const publishedAt="2027-05-01T00:00:00Z"
    const proof = {value:50,sourceUrl:"https://example.org/record",publishedAt,recordedAt:publishedAt,correctionReason:null}
    const next:Update = {...packet,entries:[{...item,outcome:"within",firstPublishedAt:publishedAt,evidence:[proof]}]}
    const done = followed(appendUpdate(prior,next,false))
    expect(done[0].outcome).toBe("within")
    expect(()=>mergeEntries(done,[item])).toThrow()
    expect(()=>checkUpdate({...next,entries:[{...next.entries[0],outcome:"above"}]},batch)).toThrow()
    expect(()=>mergeEntries(done,[{...done[0],upper:60}])).toThrow()
  })
})

describe("identify saved assumptions at a common price",()=>{
  it("names common and company-specific rates, and rejects different quotes and dates",()=>{
    const fixed=begin(structuredClone(commonRates(data,pool)[1].result))
    expect(assumptionLabel(study,labels("zh"))).toContain("WACC 9.20% / 9.50% / 9.00%")
    expect(assumptionLabel(fixed,labels("zh"))).toContain("统一 WACC 9.20%")
    expect(assumptionLabel(fixed,labels("en"))).toContain("CAGR 22.73% / 14.95% / 29.11%")
    expect(comparableStudy(study,fixed)).toBe(true)
    const other=structuredClone(fixed)
    other.result.runs[2].quote.price+=.01
    expect(comparableStudy(study,other)).toBe(false)
    fixed.result.request.time="16:01"
    expect(comparableStudy(study,fixed)).toBe(false)
  })
  it("compares standalone peer paths without inventing a new DCF for a note",()=>{
    const run=study.result.runs[1]
    const one=begin({...study.result,request:batchFor(example,uuid(),"zh",run.id),runs:[run]})
    const high={...one,peerGrowth:.25}
    expect(assumptionLabel(high,labels("zh"))).toContain("同行毛利年增 25.00%")
    expect(comparableStudy(one,high)).toBe(true)
    expect(comparableStudy(one,{...one,watch:"check margin"})).toBe(false)
    expect(comparableStudy(study,{...study,peerGrowth:.25})).toBe(false)
    expect(comparableStudy(one,study)).toBe(false)
  })
})


it("links the same joint SEC filing without rewriting quotes or other sources",()=>{
  const original = result.runs[1].quote.sourceUrl
  const archived = "https://www.sec.gov/Archives/edgar/data/1665650/000121390025018660/ea0232631-01_424b2.htm"
  expect(quoteSource(original)).toBe(archived)
  expect(quoteSource(original+"?source=custom")).toBe(original+"?source=custom")
  expect(quoteSource(result.runs[2].quote.sourceUrl)).toBe(result.runs[2].quote.sourceUrl)
  expect(result.runs[1].quote.sourceUrl).toBe(original)
  expect(comparisonMemo(pool,study,labels("zh"))).toContain(archived)
})
