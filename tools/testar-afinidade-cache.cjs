'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const load=()=>new Function('require','module',code+'\nreturn {tasteProfile400,derive800}')(n=>{if(n==='obsidian')return obs;throw Error(n)},{exports:{}})
async function scores(api,creator){
 const work=(id,name,rating,partner240=false)=>({id,f:{path:'Obras/'+id+'.md',basename:id},
  m:{type:'work',title:id,format:'Livro',creator:name,partner240,...(rating?{rating,status:'Concluído',date:'2026-01-20'}:{status:'Pendente'})}})
 const prev=work('w2','Alfa'),next=work('w3','Beta'),partner=work('w5','Beta',null,true)
 const entries=[work('w1',creator,5),prev,next,work('w4','Beta',1,true),partner],today='2026-02-01'
 const engine=api.tasteProfile400(entries,[],{today})
 const tables=await api.derive800(entries,{},today)
 return {painel:[prev,next,partner].map(x=>engine.evaluate(x).score),
  sync:[tables.affinity_me.w2.score,tables.affinity_me.w3.score,tables.affinity_partner.w5.score]}
}
async function run(){
 const instance=load(),before=await scores(instance,'Alfa'),warm=await scores(instance,'Beta'),cold=await scores(load(),'Beta')
 for(const via of ['painel','sync']){
  assert.ok(before[via][0]>before[via][1]&&cold[via][0]<cold[via][1],'A troca precisa inverter o sinal nos dois alvos de '+via)
  assert.equal(before[via][2],cold[via][2],'O outro perfil deve ficar inalterado em '+via)
 }
 assert.deepEqual(warm,cold,'Alterar só a autoria deve invalidar o modelo em memória no painel e no Sync')
 assert.deepEqual(await scores(instance,'Alfa'),before,'Desfazer a troca deve restaurar as previsões')
 console.log('OK · Cache de autoria por perfil no painel e no Sync')
}
run().catch(e=>{console.error(e);process.exitCode=1})

