'use strict'
// node tools/testar-998-autores.cjs core/main.js
const assert=require('node:assert/strict'),fs=require('node:fs')
const harnessSource=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const mock={exports:{}}
new Function('module','require',harnessSource.replace('return {Sync800,','return {discover540,scan540,key540,Sync800,'))(mock,require)
const {api}=mock.exports.harness()
const person={type:'ph-author',title:'Pessoa Exemplo'}
const work={type:'work',title:'Obra Exemplo',creator:person.title,wdId22:'Q905'}
const notable=(id='Q905',rank='normal')=>({rank,mainsnak:{property:'P800',snaktype:'value',datavalue:{
 type:'wikibase-entityid',value:{'entity-type':'item',id,'numeric-id':Number(id.slice(1))}}}})
const time={mainsnak:{snaktype:'value',datavalue:{value:{time:'+1971-04-05T00:00:00Z',precision:11}}}}
const entity=(claim=notable())=>({id:'Q107',labels:{pt:{value:person.title}},claims:{
 P31:[{mainsnak:{datavalue:{value:{id:'Q5'}}}}],P800:[claim],P569:[time]}})
const always=()=>true
const never=async()=>assert.fail('Requisição adicional inesperada')
async function run(){
 const e=entity()
 const search=async(name,auto,known,strict,org,active)=>{
  assert.deepEqual([name,auto,known,strict,org],[person.title,true,'',true,false])
  assert.equal(active(),true)
  return [{e}]
 }
 const find=(hits,m=person,verify=async()=>false,active=always)=>
  api.discover540(m,[work.title],async()=>hits.map(e=>({e})),verify,new Set([work.wdId22]),active)
 assert.equal(await find([e],person,never),e)
 assert.equal(await find([e,{...e,id:'Q108'}]),undefined)
 assert.equal(await find([e],{...person,born:'1970'},never),undefined)
 assert.equal(await find([e],{...person,personId202:'Q108'},never),undefined)
 assert.equal(await find([e],{...person,organization:true}),undefined)
 for(const row of [entity(notable('Q906')),entity(notable('Q905','deprecated')),{...e,id:'Q0'},
  {...e,labels:{}},entity({rank:'normal',mainsnak:{snaktype:'novalue'}})]){
  assert.equal(await find([row]),undefined)
 }
 let open=true
 assert.equal(await api.discover540(person,[work.title],async()=>{open=false;return [{e}]},never,new Set([work.wdId22]),()=>open),undefined)
 assert.equal(await api.discover540(person,[work.title],never,never,new Set(),()=>false),undefined)
 let verifyCount=0
 const verify=async(_e,_m,titles,active)=>{verifyCount++;assert.deepEqual(titles,[work.title]);assert(active());return true}
 assert.equal(await find([e],person,verify),e)
 assert.equal(verifyCount,0)
 assert.equal(await find([entity(notable('Q906'))],person,verify)!==undefined,true)
 assert.equal(verifyCount,1)
 async function scan(m,extra=[]){
  const rows=[person,...extra].map((m,i)=>({m,f:{path:'Autores/Exemplo'+i+'.md'}}))
  const core={settings:{life540:{}},rows:()=>[{m}],save:async()=>true}
  const discover=(p,titles,_s,_v,ids,active)=>api.discover540(p,titles,search,async()=>false,ids,active)
  await api.scan540(core,rows,always,never,discover,async()=>{})
  return core.settings.life540[api.key540(person)]
 }
 const found=await scan(work)
 assert.equal(found.id,'Q107')
 assert.equal(found.born,'1971-04-05')
 assert(!found.died)
 for(const patch of [{type:'collection'},{creator:'Outra pessoa'},{phExample161:true},{wdId22:'Q0905'},
  {wdId22:'Q906'},{source:'https://www.wikidata.org/wiki/Q906'}]){
  assert(!(await scan({...work,...patch}))?.id)
 }
 assert(!(await scan(work,[{...person,born:'1971'}]))?.id)
 console.log('Autoria · obra vinculada, identificação inequívoca, conflitos, desambiguação e interrupção OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})
