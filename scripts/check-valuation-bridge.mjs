// Offline, no download. For candidate regeneration pass --write and review the diff.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'

const val = resolve(process.env.VALUATION_REPO || '../company-valuation-implied-expectations')
const read = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
const json = file => JSON.parse(read(file))
for (const file of ['contract.ts', 'facts.json', 'comparison.ts', 'closes.json', 'us3-example.json', 'release-check.json', 'tracking.ts', 'quoteSource.ts', 'us3-sensitivity.json']) {
  assert.equal(read('src/industry/' + file), read(join(val,'src/industry',file)), 'Sync both desks: '+file)
}
const {version,...facts} = json('src/industry/facts.json')
assert.equal(version,'us3-'+createHash('sha256').update(JSON.stringify(facts)).digest('hex').slice(0,16))
const chain = json('public/data/semiconductor.json')
assert.equal(chain.meta.snapshotId,facts.pack)
assert.equal(chain.meta.digest,facts.poolDigest)
const research = json(join(val,'src/data/researchFacts.json'))
const records = []
const metrics = ['revenue','grossProfit','capex','inventory']
for (const id of facts.members) {
  const company = chain.companies.find(c=>c.id===id)
  const raw = json(join(val,'data/sources/'+id+'-companyfacts.json'))
  assert.equal(String(raw.cik).padStart(10,'0'),facts.rows.find(r=>r.id===id).cik)
  const tags = {
    revenue: id === 'nvda' ? 'Revenues' : 'RevenueFromContractWithCustomerExcludingAssessedTax',
    grossProfit: 'GrossProfit', inventory:'InventoryNet',
    capex: id === 'nvda' ? 'PaymentsToAcquireProductiveAssets' : 'PaymentsToAcquirePropertyPlantAndEquipment',
  }
  for (const key of metrics) {
    const metric=company.metrics.find(m=>m.id===key)
    assert.equal(metric.unit,'usd_m')
    for (const p of metric.points) {
      const values = raw.facts['us-gaap'][tags[key]].units.USD.filter(row=>{
        const span = (Date.parse(row.end)-Date.parse(row.start))/86400000+1
        return row.form==='10-K' && row.end===p.periodEnd && (key==='inventory' || span>=350 && span<=378)
      }).sort((a,b)=>a.filed.localeCompare(b.filed))
      assert.ok(values.length, id+' '+p.periodEnd+' '+key)
      const original=values[0]
      assert.ok(values.filter(x=>x.filed===original.filed).every(x=>x.val===original.val))
      const sec=original.val/1e6
      assert.equal(sec,p.value)
      const annual=research.companies[id].annual.find(r=>r.end===p.periodEnd)
      const f=annual?.fields
      const workbench=!f ? null : key==='revenue' ? f.totalRevenue.value : key==='grossProfit' ?
        f.totalRevenue.value-f.costOfGoodsSold.value : f[key]?.value ?? null
      if (workbench != null) assert.equal(workbench,p.value)
      const versions=facts.rows.filter(x=>x.id===id&&x.end===p.periodEnd)
      for (const v of versions) {
        assert.equal(v.fy,p.fiscalYear)
        assert.equal(v.axis,p.axisYear)
        if (key!=='inventory') assert.equal(v.start,original.start)
        if(v[key] != null) assert.equal(v[key],p.value)
      }
      records.push({id,fy:p.fiscalYear,axis:p.axisYear,end:p.periodEnd,metric:key,usdMillion:sec,workbench,
        status:!annual?'missing-year':workbench==null?'missing-field':'matched',
        tag:tags[key],start:original.start??null,firstMatched10K:original.filed,accession:original.accn,
        laterComparison:!!annual && original.filed>annual.filed})
    }
  }
}
assert.equal(records.length,48)
const count = status=>records.filter(r=>r.status===status).length
assert.deepEqual([count('matched'),count('missing-year'),count('missing-field')],[43,4,1])
const dest='public/data/bridge/reconciliation.json'
const body=JSON.stringify({version,records},null,2)+'\n'
if(process.argv.includes('--write')){
  mkdirSync('public/data/bridge',{recursive:true})
  writeFileSync(dest,body)
} else assert.equal(read(dest),body,'Run check-valuation-bridge.mjs --write to stage the new evidence.')
console.log(version, '· 48 SEC values matched · 43 common fields · 4 omitted by year · 1 missing field')
