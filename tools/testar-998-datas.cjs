'use strict'
// node tools/testar-998-datas.cjs core/main.js
const assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
assert(!/\bresume558\(|\bintent558\(/.test(code),'Não restaurar buscas de datas na inicialização do plugin')
const harness=fs.readFileSync(require.resolve('./testar-800-sync.cjs'),'utf8')
const mock={exports:{}}
new Function('module','require',harness.replace('return {Sync800,',
 'return {diagnosticDates997,key550,hooks997(books,dates){items22=books;lookup550=dates},Sync800,'))(mock,require)
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function until(test){
 for(let i=0;i<300;i++){if(test())return;await pause(10)}
 assert.fail('A fila de datas não chegou ao estado esperado')
}
async function main(){
 if(!globalThis.navigator)globalThis.navigator={onLine:true}
 const {api,vault}=mock.exports.harness(),{core}=vault()
 const rows=['Filme A','Filme B','Filme C'].map(title=>({m:{type:'work',format:'Filme',creator:'Pessoa',title}}))
 const people=[{m:{type:'ph-author',personId202:'Q101',title:'Pessoa'},f:{path:'Autores/Pessoa.md'}}]
 core.rows=()=>rows.concat(people)
 core.app.vault.getMarkdownFiles=()=>people.map(p=>p.f)
 core.meta=()=>people[0].m
 let writes=0
 core.save=async()=>{writes++;return true}
 const saved=api.key550(rows[0].m),next=api.key550(rows[1].m)
 const calls=[],waiting=[]
 const hold=()=>new Promise(resolve=>waiting.push(resolve))
 let block=true
 api.hooks997(async ids=>{
  calls.push(ids[0])
  if(block)await hold()
  return {Q101:{id:'Q101',missing:''}}
 },async(m,active)=>{
  calls.push(m.title)
  if(block&&m.title==='Filme B'){await hold();assert(!active())}
  return {url:'https://www.wikidata.org/wiki/Q102',region554:'BR',release:'2018-05-02'}
 })
 function open(){
  const box={contentEl:{isConnected:true}}
  const session=api.diagnosticDates997(core,box,rows,people,()=>true)
  session.arm()
  return ()=>{box.contentEl.isConnected=false;box.onClose()}
 }
 const closed=open()
 closed()
 await pause(510)
 assert.deepEqual(calls,[],'Fechou antes de começar')
 // Perder o foco antes de iniciar as buscas não deve impedir as duas filas.
 globalThis.document={hidden:true,visibilityState:'hidden',hasFocus:()=>false}
 const close=open()
 await until(()=>waiting.length===2)
 close()
 assert(core.pause542&&core.releaseState550.pause542)
 const close2=open()
 await pause(510)
 assert.equal(calls.length,3,'Não sobrepor uma segunda rodada à anterior')
 for(const resolve of waiting)resolve()
 await until(()=>!core.scanning540&&!core.releaseState550.scanning540)
 assert(core.settings.dates550[saved]?.at)
 assert(!core.settings.dates550[next]&&!core.settings.life540?.Q101,'Descartar dados tardios')
 block=false
 await until(()=>core.settings.life540?.Q101?.at&&core.settings.dates550[next]?.at&&!core.releaseState550.scanning540)
 close2()
 delete globalThis.document
 assert.equal(calls.filter(x=>x==='Filme A').length,1)
 assert.equal(calls.filter(x=>x==='Filme B').length,2)
 assert.equal(calls.filter(x=>x==='Filme C').length,1)
 assert.equal(calls.filter(x=>x==='Q101').length,2)
 const total=calls.length,previous=writes
 const close3=open()
 await pause(550)
 close3()
 assert.equal(calls.length,total,'Abertura com cache válido não deve forçar outra rodada')
 assert.equal(writes,previous)
 assert(!core.dateSession997)
 console.log('Datas · abertura, fechamento, descarte tardio, retomada rápida e cache válido')
}
main().catch(e=>{console.error(e);process.exit(1)})
