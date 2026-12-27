'use strict'
// node tools/testar-812-frequencia.cjs main.js
// A mesma leitura do calendário abastece a nuvem. Tudo em memória.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'testar-800-sync.cjs'),'utf8')
const host={exports:{}}
Function('require','module',src.replace('return {Sync800,GitHub800','return {statsSummary31,tagFrequency812,states,statsOwnerRows312,Sync800,GitHub800'))(require,host)
const {api}=host.exports.harness()
const {statsSummary31,tagFrequency812,states,statsOwnerRows312,block,writeDoc}=api
const reg={
 a:{name:'Arte e tempo'},b:{name:'Lugares antigos'},c:{name:'Luz do sol'},
 d:{name:'Primavera'},e:{name:'Flores'},old:{name:'Paisagens',mergedInto:'c'}
}
const files=new Map(),groups=[],works=[]
function entry(title,m={},events=[]){
 const f={path:title+'.md',basename:title}
 const x={f,m:{type:'work',format:'Livro',title,...m}}
 files.set(f.path,writeDoc(x.m,events.join('\n')))
 ;(x.m.type==='work'?works:groups).push(x)
 return x
}
const event=(day,data={},state=states[1])=>block(day,state,'',data)
const jan='2026-01-13',feb='2026-02-11',mar='2026-03-11'
const base={semanticIds:['a'],date:jan,status:states[1]}
const saga=entry('Saga',{type:'collection',collectionMode:'serial',semanticIds:['b','a']})
const editorial=entry('Editorial',{type:'collection',collectionMode:'independent',semanticIds:['b']})
const serial=[1,2].map(volume=>entry('Livro '+volume,{collection:saga.f.path,volume,semanticIds:['e']},[event(feb),event(feb,{},'Revisita · '+states[1])]))
const books=[1,2].map(n=>entry('Avulso '+n,{...base,collection:editorial.f.path}))
const one=entry('Primeira edição',{...base,work700:'work',hub700:['a','b'],edition700:'a'})
entry('Segunda edição',{...base,work700:'work',edition700:'b'})
const partner=entry('Outro Perfil',{...base,semanticIds:['d'],partner240:true})
entry('Início',{status:states[0],started:mar,emptyHistory:true,semanticIds:['d']})
entry('Cadastro',{semanticIds:['e']},[event(jan,{initial:true},states[0])])
entry('Pendente',{status:states[2],date:jan,semanticIds:['e']})
entry('Cadastro de edição',{semanticIds:['e']},[event(jan,{registration700:true})])
entry('Avaliação',{semanticIds:['e']},[event(jan,{kind:'rating',rating:4},'Avaliação')])
entry('Sem registro',{semanticIds:['e'],rating:5,status:states[2]})
entry('Item',{...base,semanticIds:['e'],format:'LEGO'})
entry('Histórico apagado',{...base,semanticIds:['e'],emptyHistory:true})
entry('Indisponível',{...base,semanticIds:['e']})
files.delete('Indisponível.md')
const part=(day,season,n,more={})=>event(day,{u:'Episódios',season,n,...more},states[0])
const anthology=entry('Antologia',{type:'work',format:'Série',seasons:{1:4,2:4,3:4},semanticMode:'individual',semanticIds:['e'],
 semanticParts:{s1:['b'],s1e1:['old','c'],s1e3:[],s2:['d'],s2e4:['b'],s3:['a']}},
 [
  part('2026-05-10',2,4,{episode530:4,prior22:{1:4}}),
  part('2026-04-10',2,2,{prior22:{1:4}}),
  part(mar,1,3,{checked22:[1,2,3]}),
  part(feb,1,2,{checked22:[1,2]}),
  part(jan,1,1,{checked22:[1]})
 ])
const source=JSON.stringify({reg,works,groups})
async function calc(range='',rows=works,extra={}){
 let reads=0
 const read=async f=>{reads++;if(!files.has(f.path))throw Error();return files.get(f.path)}
 const data=await statsSummary31(rows,groups,{read,range,...extra})
 const results=tagFrequency812({data,works,groups,reg})
 assert(reads<=new Set(rows.map(x=>x.f.path)).size)
 for(const r of results){
  assert.equal(r.units.size,r.value)
  assert.equal(r.list.length,new Set(r.list.map(x=>x.f.path)).size)
 }
 return {data,results}
}
const expect=async(ids,...params)=>{
 const {results}=await calc(...params)
 assert.deepEqual(results.map(r=>r.id+r.value),ids)
 return results
}
async function run(){
 const mine=statsOwnerRows312(works,groups,true,'me')
 const theirs=statsOwnerRows312(works,groups,true,'partner')
 await expect(['d1'],'2026-01',theirs)
 await expect(['a3','c1'],'2026-01',mine)
 const first=await expect(['a3','c1','d1'],'2026-01',works,{registrations:true})
 assert.equal(first[0].name,'Arte e Tempo')
 assert.deepEqual(first[0].list,[...books,one])
 assert.deepEqual(first[1].list,[anthology])
 assert.deepEqual(first[2].list,[partner])
 const february=await expect(['b2','a1'],'2026-02',[...works,...works])
 assert.deepEqual(february[0].list,[...serial,anthology])
 assert.deepEqual(february[1].list,serial)
 await expect(['d1'],'2026-03')
 await expect(['d1'],'2026-04')
 await expect(['b1'],'2026-05')
 await expect(['b2','a1','d1'],'custom',works,{since:'2026-02',until:'2026-03'})
 await expect(['a4','d3','b2','c1'],'2026')
 await expect(['a4','d3','b2','c1'])
 await expect([],'2025')
 await expect([],'2026-03',[anthology])
 const {data}=await calc('')
 assert.deepEqual(tagFrequency812({data,works,groups,reg:null}),[])
 assert.equal(data.unreadable,1)
 assert.equal(JSON.stringify({reg,works,groups}),source)
 assert.equal(await statsSummary31(works,groups,{alive:()=>false}),null)
 console.log('8.1.2 · Frequência por período, filtros, herança, edições, séries, perfis e leitura única OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})
