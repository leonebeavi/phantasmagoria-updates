'use strict'
// node tools/testar-999-tentativas.cjs core/main.js
// Em memória, sem rede. A guarda de execução também interrompe o laço legado sem limite.
const assert=require('node:assert/strict'),fs=require('node:fs')
const harness=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const mock={exports:{}}
new Function('module','require',harness.replace('return {Sync800,',
 'return {consult550,key550,progress541,Sync800,'))(mock,require)

async function main(){
 if(!globalThis.navigator)globalThis.navigator={onLine:true}
 const {api,vault}=mock.exports.harness()
 const {core}=vault()
 const rows=Array.from({length:562},(_,i)=>({m:{type:'work',format:'Filme',creator:'Pessoa',title:'Filme '+i}}))
 const keys=rows.map(x=>api.key550(x.m))
 assert.equal(new Set(keys).size,562)
 let clock=Date.now(),saved=0
 const realClock=Date.now
 Date.now=()=>clock
 try{
  const original=Object.fromEntries(keys.slice(0,560).map((k,i)=>[k,Object.freeze({at:clock,id:i<530?'':'Q'+(i+1),changes:[]})]))
  const [a,b]=keys.slice(560)
  core.settings.dates550={...original,[a]:{failed541:clock-1000},[b]:{failed541:clock-1000}}
  core.save=async()=>{saved++;return true}
  const result={region554:'BR',release:'2018-05-02',url:'https://www.wikidata.org/wiki/Q102'}
  const transient=()=>Object.assign(Error('https://example.invalid/?secret=SEGREDO_LOCAL'),{status560:503})
  const progress=()=>api.progress541(keys,core.settings.dates550,clock)
  const round=async(automatic,reply,limit)=>{
   let waits=0,checks=0
   const calls=[]
   const active=()=>++checks<500&&calls.length<=limit&&waits<60
   const lookup=async m=>{calls.push(api.key550(m));return reply(m,calls.length)}
   const wait=async ms=>{waits++;clock+=ms}
   await api.consult550(core,rows,lookup,wait,automatic,active)
   assert(checks<500&&calls.length<=limit&&waits<60,'A rotina continuou repetindo a consulta')
   assert(!core.releaseState550.scanning540)
   assert(!core.releaseState550.saveError556)
   for(const k of keys.slice(0,560))assert.deepEqual(core.settings.dates550[k],original[k])
   return calls
  }
  const failed={total:562,checked:560,unknown:530,failed:2}
  assert.deepEqual(progress(),failed)
  const attempts=await round(true,()=>{throw transient()},6)
  assert.deepEqual(attempts.sort(),[a,a,a,b,b,b].sort())
  assert.deepEqual(progress(),failed)
  for(const k of [a,b]){
   const entry=core.settings.dates550[k]
   assert(entry.failed541&&entry.issue999&&!entry.at)
   assert(entry.next999>clock&&entry.next999>=clock+14*60000&&entry.next999<=clock+16*60000)
   assert(!/SEGREDO_LOCAL|example\.invalid/.test(JSON.stringify(entry)))
  }
  const before=saved
  assert.deepEqual(await round(true,()=>result,0),[])
  assert.equal(saved,before)
  assert.deepEqual(progress(),failed)
  assert.deepEqual((await round(false,()=>result,2)).sort(),[a,b].sort())
  assert.deepEqual(progress(),{total:562,checked:562,unknown:530,failed:0})
  for(const k of [a,b]){
   const entry=core.settings.dates550[k]
   assert(entry.at&&entry.id&&!entry.failed541&&!entry.issue999&&!entry.next999)
  }

  delete core.settings.dates550[a]
  assert.deepEqual(await round(true,(_,i)=>{if(i===1)throw transient();return result},2),[a,a])
  assert.equal(progress().checked,562)
  delete core.settings.dates550[b]
  const until=clock+60*60000
  assert.deepEqual(await round(true,()=>{throw Object.assign(transient(),{retryAt558:until,status560:429})},1),[b])
  assert(core.settings.dates550[b].next999>=until)
  assert.equal(progress().checked,561)
  assert.deepEqual(await round(true,()=>result,0),[])
  clock=core.settings.dates550[b].next999+1
  assert.deepEqual(await round(true,()=>result,1),[b])
  assert.equal(progress().checked,562)
  console.log('Lançamentos · 560/562, tentativas limitadas, retomada manual e automática, sigilo e espera da fonte.')
 }finally{Date.now=realClock}
}
main().catch(e=>{console.error(e);process.exitCode=1})
