'use strict'
// Run with node tools/testar-612-regressao.cjs path/to/main.js
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const previous=fs.readFileSync(path.join(__dirname,'testar-611-regressao.cjs'),'utf8')
const marker='const cases=String.raw`'
const cases=String.raw`
  await test('6.1.2 · Estante com filtros simultâneos e abertura da ficha',async()=>{
   const selected=[],make=(key,m)=>{const f=add(key+'.md',m,'');selected.push(f);return f}
   const g=make('Coleções/Grupo Teste',{type:'collection',title:'Grupo Teste',format:'Livro',total:3})
   const work=(volume,title,owned,status)=>make('Obras/'+title,{type:'work',title,format:'Livro',collection:g.path,volume,owned,wishlist:!owned,status})
   const done=work(1,'Volume Alpha',true,states[1]),pending=work(2,'Volume Beta',true,states[2]),wish=work(3,'Volume Delta',false,states[2])
   const root=document.body.createDiv({cls:'ph-home'}),p={el:root,native:false,path:null,tab:'Estante',sub:'Visão Geral',stack:[],limit:100}
   const d=Object.assign(Object.create(Diary.prototype),core,{rows:()=>core.rows().filter(x=>selected.includes(x.f)),size:100,settings:{groupShelf207:true,filters630:{mediaTabs21:true,shelf:'Livros'}}})
   let opened
   d.openNative=f=>{opened=f.path};d.draw=p=>d.drawBody24(p);d.drawBody24(p)
   const names=()=>[...root.querySelectorAll('.copy158 strong')].map(x=>x.textContent)
   const status=v=>change([...root.querySelectorAll('select')].find(e=>e.classList.contains('p8-Situação')),v)
   const ownership=v=>change(root.querySelector('select.p8-Acervo'),v)
   const query=v=>change(root.querySelector('input.p9-search'),v)
   eq(names(),['Grupo Teste'],'full group')
   status(states[2]);eq(names(),['Grupo Teste'],'two pending')
   root.querySelector('.groupCard209').click();eq(opened,g.path,'open group')
   ownership('Tenho');eq(names(),['Volume Beta'],'intersection')
   assert(!root.querySelector('.groupCard209'),'no grouped card')
   root.querySelector('.poster158').click();eq(opened,pending.path,'open matching work')
   query('Alpha');eq(names(),[],'no false matches')
   query('');status(states[1]);eq(names(),['Volume Alpha'],'completed')
   ownership('Wishlist');eq(names(),[],'none in wishlist completed')
   status(states[2]);eq(names(),['Volume Delta'],'wishlist')
   ownership('Todos');query('Beta');eq(names(),['Volume Beta'],'search')
   query('');status('');eq(names(),['Grupo Teste'],'reset')
   clearTimeout(d.prefTimer30);root.remove();for(const f of selected)store.delete(f.path)
  })
  await test('6.1.2 · recorte sem alterar volumes, progresso ou capa original',async()=>{
   const group={m:{type:'collection',title:'Teste',total:9,coverMember273:'v1'},f:{path:'G'}}
   const vs=[1,4,9].map(volume=>({m:{type:'work',format:'Livro',collection:'G',volume,status:volume===9?states[2]:states[1],owned:true},f:{path:'v'+volume}}))
   const index=groups207(vs,()=>group),original=JSON.stringify([group,vs])
   const e=visibleGroups612([vs[2],vs[1]],index).get('G')
   eq(e.vs.map(x=>x.m.volume),[4,9],'order');eq(e.info209.ratio,.5,'partial progress')
   eq(collectionArt1715(e.group,e.vs,e.vs[0],()=>true).f.path,'v4','visible art')
   eq(visibleGroups612([],index).size,0,'empty');eq(visibleGroups612(vs,null),null,'disabled')
   eq(JSON.stringify([group,vs]),original,'no mutation')
  })
  await test('6.1.2 · diagnóstico interno',async()=>{const checks=selfCheck();console.log('internal',checks.length);eq(checks.filter(c=>!c[1]),[],'self check')})
`
if(previous.split(marker).length!==2)throw Error('Missing integration harness')
const suite=previous.replace(marker,()=>marker+cases).replace("eq(payload.version,'6.1.1','version')","eq(payload.version,'6.1.2','version')")
vm.runInThisContext('(function(require,__dirname,__filename){'+suite+'\n})',{filename:__filename})(require,__dirname,__filename)
