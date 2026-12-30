'use strict'
// Execute sem rede, sem contas externas e sem ler arquivos da coleção.
const assert = require('node:assert/strict')
const fs = require('node:fs'), path = require('node:path')
const tiers = require('./curadoria/tiers.cjs')
const source = fs.readFileSync(path.join(__dirname, 'curadoria-auto.cjs'), 'utf8')
const workflow = fs.readFileSync(path.join(__dirname, '../.github/workflows/curadoria-auto.yml'), 'utf8')
assert.doesNotMatch(source + workflow, /--(?:with-publishers|skip-publishers|pub-budget)|fetchPublisherSignals|collectors\/publishers/)
const groups = [
  { commerceKey:'a', isbn:'0000000000000', asin:'TEST', tier:'T0', due:true, neverChecked:true, inDaily:true },
  { commerceKey:'b', isbn:'0000000000001', tier:'T1', activeRare:true, neverChecked:true },
  { commerceKey:'c', isSteam:true, steamAppId:'123', tier:'T0', due:true, neverChecked:true }
].map(g=>({...g,members:[]}))
const prior = {version:1, items:{a:{coverPrice:48, points:[{price:30,status:'available'}]}},rarity:{a:{publisherUrl:'https://example.test/antigo',status:'limited'}}}
const plan={groups,allItems:[]}
for (const mode of ['daily','rarity','sync-trigger','audit-undecided']) {
  for (const force of [false,true]) for (const amazonBudget of [0,1,15,40]) {
    const b=tiers.selectBatches(plan,{mode,force,amazonBudget})
    assert.deepEqual(Object.keys(b).sort(),['amazon','needsSecondary','steam'])
    assert.deepEqual(b.steam,[groups[2]])
    assert.deepEqual(b.amazon,amazonBudget?[groups[0]]:[])
    assert.deepEqual(b.needsSecondary.map(x=>x.commerceKey),['b'])
  }
}
const cli={exports:{}},logs=[]
let publishes=0
const load=name=>{
 if(name==='node:fs')return {readFileSync:p=>JSON.stringify(p.endsWith('observations.json')?{adaptive:prior}:{})}
 if(name==='node:child_process')return {execFileSync:()=> '0'.repeat(40)}
 if(name==='./curadoria/tiers.cjs')return {...tiers,buildAdaptivePlan:async()=>plan}
 if(name==='./curadoria/collectors/amazon-apify.cjs')return {resolveApifyAccounts:()=>[],fetchAmazonApifyPool:async()=>{throw new Error('dry-run não deve chamar Apify')}}
 if(name==='./curadoria/collectors/steam.cjs')return {fetchSteamBatch:async()=>{throw new Error('dry-run não deve chamar Steam')}}
 if(name==='./curadoria/collectors/amazon-search-apify.cjs')return {}
 if(name==='./curadoria/publish.cjs')return {buildPublications:data=>{
   assert.equal(data.freshPublishers.size,0)
   assert.deepEqual(data.state.items,prior.items)
   assert.deepEqual(data.state.rarity,prior.rarity)
   assert.equal(data.state.metrics?.totalAmazonCallsMonth||0,0)
   publishes++
   return {files:{},summary:{dailyHighlights:0,activeRare:0,linksCount:0,secondaryTriggers:[],auditQueue:{expiringRare:[],scarcityCandidates:[],reprintCandidates:[]}}}
 }}
 assert(!name.includes('collectors/'))
 return require(name)
}
Function('module','require','console','process',source.replace(/^#!.*\n/,''))(cli,load,{log:s=>logs.push(JSON.parse(s))},{env:{}})
;(async()=>{
 await cli.exports.runCli(['status'])
 for (const mode of ['daily','rarity','sync-trigger','audit-undecided'])await cli.exports.runCli(['run','--mode',mode,'--dry-run'])
 assert.equal(publishes,4)
 assert(!JSON.stringify(logs).includes('publishers'))
 assert(logs.slice(1).every(x=>x.dryRun&&x.wrote===0))
 console.log('OK · 32 combinações, status e quatro modos de execução sem VTEX. Preços e histórico preservados.')
})().catch(e=>{console.error(e);process.exitCode=1})
