'use strict'
// Índice do painel e das leituras de inspeção. Não contém dados nem dependências do vault real.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {EventEmitter}=require('node:events')
const file=process.argv[2]||path.join(__dirname,'../core/main.js')
const code=fs.readFileSync(file,'utf8')
const obs={Plugin:class{},Component:class{},Modal:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse}
const {Diary,VaultIndex,splitDoc}=new Function('module','require',code+'\nreturn {Diary:module.exports,VaultIndex,splitDoc}')({},name=>{
 assert.equal(name,'obsidian')
 return obs
})
const pause=()=>new Promise(resolve=>setTimeout(resolve,1))
function fixture(count){
 const files=Array.from({length:count},(_,i)=>({
  path:'Obras/'+i+'.md',stat:{mtime:i%41,size:100,ctime:0},
  frontmatter:{type:'work',title:'Obra '+i,format:'Livro',status:'Desejado',tags:['tema/fantasia'],date:'2026-01-'+String(i%28+1).padStart(2,'0')}
 }))
 const metrics={scans:0,reads:0}
 const vault=new EventEmitter(),metadataCache=new EventEmitter()
 metadataCache.getFileCache=f=>f
 vault.getMarkdownFiles=()=>{metrics.scans++;return files.slice()}
 vault.cachedRead=vault.read=async f=>{
  metrics.reads++
  const raw='---\n'+JSON.stringify(f.frontmatter)+'\n---\n'
  await pause()
  return raw
 }
 const core=Object.assign(new Diary(),{app:{vault,metadataCache},registerEvent(){}})
 return {files,metrics,vault,metadataCache,core}
}
async function checks(){
 const {core,vault,metadataCache,files,metrics}=fixture(4)
 const original=core.rows()
 const idx=core.vaultIndex=new VaultIndex(core)
 const initial=core.rows()
 assert.deepEqual(initial,original)
 initial[0].m.title='Mutação'
 initial[0].m.tags.push('alteração isolada')
 assert.equal(core.rows()[0].m.tags.length,1)
 assert.equal(initial[0].f.frontmatter.tags.length,1)
 initial.pop()
 assert.deepEqual(core.rows(),original)
 assert.equal(metrics.scans,2)
 const f=files[0],title=()=>core.rows().find(x=>x.f===f)?.m.title
 for(const event of ['modify','changed','resolved']){
  f.frontmatter.title=event
  if(event==='modify')vault.emit(event,f)
  else metadataCache.emit(event,f)
  assert.equal(title(),event)
 }
 await idx.diagnostic(f,false)
 const doc=await idx.diagnostic(f,true)
 doc.m.title='Alterado'
 assert.equal((await idx.diagnostic(f,true)).m.title,'resolved')
 assert.equal(metrics.reads,2)
 f.frontmatter.title='Atual'
 vault.emit('modify',f)
 assert.equal((await idx.diagnostic(f,true)).m.title,'Atual')
 f.stat.mtime++
 f.frontmatter.title='Mesmo caminho'
 assert.equal((await idx.diagnostic(f,true)).m.title,'Mesmo caminho')
 const old=f.path
 f.path='Obras/Nova.md'
 vault.emit('rename',f,old)
 assert.ok(!idx.docs.has(f))
 const read=idx.diagnostic(f,true)
 f.frontmatter.title='Edição durante leitura'
 vault.emit('modify',f)
 await read
 assert.equal((await idx.diagnostic(f,true)).m.title,'Edição durante leitura')
 files.shift()
 vault.emit('delete',f)
 assert.equal(title(),undefined)
 files.push(f)
 vault.emit('create',f)
 assert.equal(title(),'Edição durante leitura')
 const other=fixture(2)
 other.core.vaultIndex=new VaultIndex(other.core)
 assert.equal(other.core.rows().length,2)
 assert.equal(other.metrics.reads,0)
}
async function benchmark(){
 const {files,core,metrics,vault}=fixture(2000)
 async function measure(){
  const start=performance.now(),scans=metrics.scans,reads=metrics.reads
  for(let n=0;n<9;n++)assert.equal(core.rows().length,2000)
  const end=performance.now()
  // Mesmo tamanho dos lotes de inspectVault. Simula 1 ms de E/S. Exclui DOM e regras.
  for(let i=0;i<files.length;i+=6)await Promise.all(files.slice(i,i+6).map(async f=>{
   const doc=core.vaultIndex?await core.vaultIndex.diagnostic(f,true):splitDoc(await vault.read(f))
   assert.equal(doc.m.title,f.frontmatter.title)
  }))
  return {rowsMs:Math.round(end-start),docsMs:Math.round(performance.now()-end),scans:metrics.scans-scans,reads:metrics.reads-reads}
 }
 const initial=await measure()
 core.vaultIndex=new VaultIndex(core)
 const cold=await measure()
 const warm=await measure()
 assert.deepEqual([initial.scans,cold.scans,warm.scans],[9,1,0])
 assert.deepEqual([initial.reads,cold.reads,warm.reads],[2000,2000,0])
 console.log('2.000 fichas sintéticas · 9 consultas e leitura do Diagnóstico (sem interface)',{initial,cold,warm})
}
checks().then(benchmark).catch(e=>{console.error(e);process.exitCode=1})
