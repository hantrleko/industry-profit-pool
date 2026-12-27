import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { auditCohort, designChange, impliedPool, pct } from "../lib/impliedPool.ts"
import { parseChain } from "../lib/parse.ts"
import {
  checkResult, example, facts, receiptKey, requestKey, requestFor, resolveCohort, ttl, type StudyResult,
} from "./contract.ts"
import { consume, readHandoff, valuationAddress } from "./session.ts"
import { initialNotes, makeCase, matchCase, parseFile, readCases, saveCase } from "./cases.ts"
import { makeMemo, peerScenarios } from "./memo.ts"

const json = (path:string) => JSON.parse(readFileSync(path,"utf8"))
const data = parseChain(json("public/data/semiconductor.json"))
const result = checkResult(json("src/industry/nvda-example.json"))
const current = { result, external:false }
const newId = () => crypto.randomUUID()
function memory() {
  const map = new Map<string,string>()
  const storage:Storage = { get length(){return map.size}, getItem:k=>map.get(k) ?? null,
    setItem:(k,v)=>{map.set(k,v)}, removeItem:k=>{map.delete(k)}, clear:()=>map.clear(), key:i=>[...map.keys()][i] ?? null }
  return storage
}
function pending(storage:Storage, now:number, study:StudyResult = result) {
  const token = newId()
  const resume = {hash:"l=zh&seg=design&dl=nvda&dr=amd&sk=15",year:2024,lens:"revenue",scroll:350,drawer:true}
  storage.setItem(requestKey(study.request.id),JSON.stringify({request:study.request,resume,issuedAt:now}))
  storage.setItem(receiptKey(token),JSON.stringify({issuedAt:now,result:study}))
  return token
}

describe("public versions and cohort",()=>{
  it("preserves the 43+4+1 reconciliation and later capital spending disclosure",()=>{
    const audit = json("public/data/bridge/reconciliation.json")
    expect(audit.version).toBe(facts.version)
    const count = (status:string)=>audit.records.filter((r:{status:string})=>r.status===status).length
    expect([audit.records.length,count("matched"),count("missing-year"),count("missing-field")]).toEqual([48,43,4,1])
    expect(audit.records.find((r:{status:string})=>r.status==="missing-field")).toMatchObject({
      id:"nvda",metric:"capex",fy:2023,usdMillion:1833,workbench:null,firstMatched10K:"2024-02-21",laterComparison:true,
    })
    expect(facts.rows.find(r=>r.id==="nvda" && r.fy===2023)?.capex).toBeNull()
  })
  it("pinpoints a 2024 aligned cohort without treating it as three FY2024s",()=>{
    const audit=auditCohort(data,example)
    expect(audit.members.map(x=>x.row?.fy)).toEqual([2025,2024,2024])
    expect(audit.members.map(x=>x.row?.grossProfit)).toEqual([97858,12725,32509])
    expect(audit.total).toBe(143092)
    expect(audit.peers).toBe(45234)
    expect(pct(audit.share!)).toBe("68.39%")
    expect(auditCohort(data,{...example,axis:2025}).target).toBeFalsy()
    expect(auditCohort(data,{...example,axis:2025,date:"2026-11-20"}).target?.fy).toBe(2026)
  })
  it("does not choose a later comparison column or a report filed after the cutoff",()=>{
    const original = {axis:2023,date:"2024-02-22",time:"16:00"}
    expect(resolveCohort(original).target?.shareBasis).toBe(facts.split.before)
    expect(resolveCohort({...example,axis:2023}).target?.shareBasis).toBe(facts.split.after)
    const sameDay={...example,date:"2025-02-26"}
    expect(auditCohort(data,sameDay).target).toBeFalsy()
    expect(auditCohort(data,sameDay).total).toBeNull()
    expect(()=>requestFor(sameDay,newId(),"zh")).toThrow()
    expect(()=>resolveCohort({...sameDay,time:""})).toThrow()
    expect(auditCohort(data,{...sameDay,time:"16:49"}).target?.fy).toBe(2025)
  })
  it("fails closed for a changed snapshot, issuer, period, amount, unit or proxy",()=>{
    const broken=structuredClone(data)
    broken.meta.digest="different"
    expect(()=>auditCohort(broken,example)).toThrow()
    for (const defect of ["period","amount","unit","proxy","ticker","duplicate","missing"]) {
      const candidate=structuredClone(data)
      const company=candidate.companies.find(c=>c.id==="amd")!
      const gp=company.metrics.find(m=>m.id==="grossProfit")!
      const point=gp.points.find(p=>p.axisYear===2024)!
      if (defect==="period") point.periodEnd="2024-12-31"
      if (defect==="ticker") company.ticker="NVDA"
      if (defect==="unit") gp.unit="usd"
      if (defect==="amount") point.value=0
      if (defect==="proxy") point.kind="proxy"
      if (defect==="duplicate") gp.points.push(point)
      if (defect==="missing") candidate.companies=candidate.companies.filter(c=>c.id!=="amd")
      const audit=auditCohort(candidate,example)
      expect(audit.target?.id).toBe("nvda")
      expect(audit.share).toBeNull()
      expect(()=>impliedPool(candidate,result,.15)).toThrow()
    }
  })
  it("keeps the descriptive four-member scope out of the historical cohort",()=>{
    const d=designChange(data,2025)!
    expect([d.before,d.after,d.increase]).toEqual([164994,238455,73461])
    const n=d.rows.find(row=>row.id==="nvda")!
    expect([n.increase,pct(n.contribution!),pct(n.prior),pct(n.share)]).toEqual([55605,"75.69%","59.31%","64.36%"])
    const flat=structuredClone(data)
    for(const company of flat.companies.filter(c=>c.segment==="design")){
      const gp=company.metrics.find(m=>m.id==="grossProfit")!
      gp.points.find(p=>p.axisYear===2025)!.value=gp.points.find(p=>p.axisYear===2024)!.value
    }
    expect(designChange(flat,2025)?.rows.every(r=>r.contribution===null)).toBe(true)
    expect(designChange(flat,2022)).toBeNull()
  })
})

describe("solved path and immutable case files",()=>{
  it("computes peer sensitivity without changing price, implied growth or target gross profit",()=>{
    const p=impliedPool(data,result,.15), strong=impliedPool(data,result,.25)
    expect(p.path).toHaveLength(6)
    expect(pct(p.end.share)).toBe("74.85%")
    expect(pct(strong.end.share)).toBe("66.23%")
    expect(pct(p.threshold)).toBe("22.57%")
    expect(p.end.grossProfit).toBe(strong.end.grossProfit)
    expect(impliedPool(data,result,p.threshold).end.share).toBeCloseTo(p.start.share,12)
    expect(peerScenarios(p)[3].share).toBeCloseTo(strong.end.share,12)
    expect([result.price,pct(result.growth)]).toEqual([120.15,"22.73%"])
    for(const bad of [-.01,.36,Infinity,NaN])expect(()=>impliedPool(data,result,bad)).toThrow()
  })
  it("rejects unknown versions, conflicting companies, broken math, future quotes and unexpected fields",()=>{
    const edit = (fn:(copy:StudyResult)=>void) => {
      const copy=structuredClone(result)
      fn(copy)
      expect(()=>checkResult(copy)).toThrow()
    }
    edit(r=>{r.model="x"})
    edit(r=>{r.request.version="other"})
    edit(r=>{r.request.axis=2025})
    edit(r=>{r.request.members.reverse()})
    edit(r=>{r.request.end="2025-12-31"})
    edit(r=>{r.request.issuer="tsla"})
    edit(r=>{r.quote.observedAt="2025-02-27T21:01:00Z"})
    edit(r=>{r.quote.sourceUrl="javascript:void(0)"})
    edit(r=>{r.quote.sourceUrl="https://a:b@example.org/"})
    edit(r=>{r.quote.shareBasis=facts.split.before})
    edit(r=>{r.shareBasis="as-filed"})
    edit(r=>{r.quote.price=0})
    edit(r=>{r.growth=NaN})
    edit(r=>{r.repriced=Infinity})
    edit(r=>{r.residualPerShare=.5})
    edit(r=>{r.input.elapsedYears=0})
    edit(r=>{r.input.wacc=r.input.terminalGrowthRate})
    edit(r=>{r.path[0].revenue*=1.01})
    edit(r=>{r.path[1].grossProfit=0})
    edit(r=>{r.path[3].year=3})
    edit(r=>{r.path.pop()})
    expect(()=>checkResult({...result,unit:"EUR"})).toThrow()
    expect(()=>checkResult({...result,repriced:String(result.repriced)})).toThrow()
    expect(()=>checkResult({...result,notes:"private"})).toThrow()
    expect(()=>parseFile(" ".repeat(65537))).toThrow()
  })
  it("versions changed assumptions and leaves malformed records untouched",()=>{
    const store=memory()
    const c=makeCase(current,initialNotes)
    saveCase(c,store)
    expect(()=>saveCase(makeCase(current,initialNotes),store)).toThrow()
    const next=makeCase({...current,saved:c},{...initialNotes,peerGrowth:.25})
    saveCase(next,store)
    expect(next.parentId).toBe(c.id)
    store.setItem("ippl.research.case.v1.invalid","{")
    const old=readCases(store)
    expect(old.rejected).toBe(1)
    expect(old.list).toHaveLength(2)
    expect(old.list.find(x=>x.id===c.id)?.peerGrowth).toBe(.15)
    expect(matchCase(old.list,parseFile(JSON.stringify(c)))).toBe("duplicate")
    expect(matchCase(old.list,parseFile(JSON.stringify({...c,check:"changed"})))).toBe("conflict")
    expect(parseFile(JSON.stringify(c)).external).toBe(true)
    expect(()=>parseFile(JSON.stringify({...c,members:c.members.slice(1)}))).toThrow()
    expect(store.length).toBe(3)
  })
  it("exports the same share and provenance with escaped notes",()=>{
    const notes={...initialNotes,thesis:"<script>[note](https://example.org)</script>"}
    const memo=makeMemo({...current,external:true},impliedPool(data,result,.15),notes,"zh")
    for(const text of ["74.85%","66.23%","22.57%","22.73%","68.39%","120.1453","270,749","未在本机重算","0001045810-25-000023"])expect(memo).toContain(text)
    expect(memo).not.toContain("<script>")
    expect(memo).not.toContain("[note](")
  })
})

describe("one-use receipt",()=>{
  it("allows two previews and rejects replay, expiry, tampering and cross-tab requests",()=>{
    const store=memory(), now=Date.now()-1500, token=pending(store,now)
    const a=readHandoff(token,store)
    expect(a.pending.resume.scroll).toBe(350)
    expect(readHandoff(token,store)).toEqual(a)
    expect(()=>readHandoff(token,memory())).toThrow()
    expect(()=>readHandoff(token,store,now+ttl)).toThrow()
    expect(()=>readHandoff(token,store,now-1)).toThrow()
    const other={...result,request:{...result.request,id:newId()}}
    const b=pending(store,now,other)
    consume(a,store)
    expect(()=>consume(a,store)).toThrow()
    expect(readHandoff(b,store).result.request.id).toBe(other.request.id)
    store.setItem(receiptKey(b),JSON.stringify({issuedAt:now,result}))
    expect(()=>readHandoff(b,store)).toThrow()
  })
  it("uses deployment paths or explicit local ports and drops any arbitrary return parameter",()=>{
    expect(valuationAddress(new URL("http://127.0.0.1:43123/industry-profit-pool/?return=bad")).href).toBe("http://127.0.0.1:5176/")
    expect(valuationAddress(new URL("https://example.org/industry-profit-pool/")).href).toBe("https://example.org/company-valuation-implied-expectations/")
  })
})
