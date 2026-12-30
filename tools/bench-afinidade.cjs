'use strict'
// Benchmark reproduzível do motor unificado de afinidade 9.7.
// Uso:
//   node tools/bench-afinidade.cjs [core/main.js]          (dados sintéticos, seguro para CI)
//   node tools/bench-afinidade.cjs [core/main.js] --sync   (validação local sobre sync/, sem imprimir títulos)
//   node tools/bench-afinidade.cjs [core/main.js] --sync --profile=partner
const fs=require('node:fs'),path=require('node:path')
const args=process.argv.slice(2)
const useSync=args.includes('--sync')
const target=args.find(a=>!a.startsWith('--'))||'core/main.js'
const code=fs.readFileSync(target,'utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const api=new Function('require','module',code+'\nreturn {fit400,predict400,tasteProfile400,predictorData400,predictionSettings400,crossvalidate400,backtest400,applyThemes330,tag30,authors177,view700}')(n=>n==='obsidian'?obs:require(n),{exports:{}})

function readTable(dir){
 const rows=[]
 if(!fs.existsSync(dir))return rows
 for(const file of fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort()){
  const d=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'))
  if(!d.columns||!d.rows)continue
  for(const arr of Object.values(d.rows)){
   const o={}
   d.columns.forEach((c,i)=>{if(arr[i]!==undefined&&arr[i]!==null)o[c]=arr[i]})
   o.id=o.$id
   if(o.id&&!o.deleted)rows.push(o)
  }
 }
 return rows
}

function spearman(xs,ys){
 const rank=arr=>{
  const idx=arr.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0])
  const out=new Array(arr.length)
  for(let i=0;i<idx.length;){
   let j=i+1;while(j<idx.length&&idx[j][0]===idx[i][0])j++
   const r=(i+j-1)/2+1
   for(let k=i;k<j;k++)out[idx[k][1]]=r
   i=j
  }
  return out
 }
 if(xs.length<3)return null
 const rx=rank(xs),ry=rank(ys),n=xs.length
 const mx=rx.reduce((s,v)=>s+v,0)/n,my=ry.reduce((s,v)=>s+v,0)/n
 let num=0,dx=0,dy=0
 for(let i=0;i<n;i++){const a=rx[i]-mx,b=ry[i]-my;num+=a*b;dx+=a*a;dy+=b*b}
 return dx&&dy?num/Math.sqrt(dx*dy):0
}

function riskAuc(items){
 const pos=items.filter(x=>x.actual<=2.5),neg=items.filter(x=>x.actual>2.5)
 if(!pos.length||!neg.length)return null
 let wins=0,total=0
 for(const p of pos)for(const q of neg){
  const rp=p.risk??0,rq=q.risk??0
  total++;if(rp>rq)wins++;else if(rp===rq)wins+=.5
 }
 return wins/total
}

function buildSynthetic(){
 const reg=Object.fromEntries(Array.from({length:16},(_,i)=>['t'+i,{name:'Tag '+i,definition:'Def '+i}]))
 const day=n=>new Date(Date.UTC(2025,0,n)).toISOString().slice(0,10)
 let seed=970
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const formats=['Livro','Filme','Anime','Jogo'],themes=['Terror','Gótico','Grotesco','Comédia','Drama','Sci-Fi']
 const works=Array.from({length:90},(_,i)=>{
  const fmt=formats[i%formats.length],th=[themes[i%themes.length],themes[(i+2)%themes.length]]
  const tags=['t'+(i%6),'t'+(6+(i%6))]
  const base=3.4+(th.includes('Gótico')?.7:0)+(th.includes('Comédia')?-.6:0)+(tags.includes('t0')?.6:0)+(tags.includes('t1')?-.5:0)+(rnd()-.5)*.9
  const rating=Math.max(.5,Math.min(5,Math.round(base*2)/2))
  return {id:'w'+i,f:{path:'Obras/w'+i+'.md',basename:'w'+i},m:{type:'work',title:'W'+i,format:fmt,tags:th.map(api.tag30),semanticIds:tags,status:'Concluído',rating,finished:day(i+1)}}
 })
 return {works:api.applyThemes330(works),groups:[],options:{...api.predictionSettings400({semantic810:reg}),today:day(120)}}
}

function buildFromSync(syncDir=path.resolve('sync')){
 const worksRaw=readTable(path.join(syncDir,'works'))
 const colsRaw=readTable(path.join(syncDir,'collections'))
 const conceptsRaw=readTable(path.join(syncDir,'concepts'))
 const meRaw=new Map(readTable(path.join(syncDir,'me')).map(r=>[r.id,r]))
 const partnerRaw=new Map(readTable(path.join(syncDir,'partner')).map(r=>[r.id,r]))
 const reg={}
 for(const c of conceptsRaw)if(!c.deleted){const entry={name:c.name,definition:c.definition||c.name};if(c.aliases?.length)entry.aliases=c.aliases;if(c.parents&&Object.keys(c.parents).length)entry.parents=c.parents;if(c.related&&Object.keys(c.related).length)entry.related=c.related;if(c.mergedInto)entry.mergedInto=c.mergedInto;reg[c.id]=entry}
 // O núcleo espera nomes, não objetos {id} ou {name}. Use um identificador
 // local estável por crédito para não reunir autorias em "[object Object]".
 const authorKeys=new Map()
 function creator(credits){
  const keys=[]
  for(const credit of credits||[]){
   const ref=credit.id?'id:'+credit.id:credit.name?.trim()?'name:'+credit.name.trim().toLowerCase():''
   if(!ref)continue
   if(!authorKeys.has(ref))authorKeys.set(ref,'creator'+authorKeys.size)
   keys.push(authorKeys.get(ref))
  }
  // Sem créditos próprios, deixar o núcleo herdar os da narrativa serial.
  return keys.length?keys:undefined
 }
 const colPath=id=>'Colecoes/'+id+'.md'
 function common(w){
  return {title:w.title||w.id,format:w.format,tags:(w.themes||[]).map(api.tag30),
   semanticIds:w.semanticIds||[],semanticMode:w.semanticMode,semanticParts:w.semanticParts,
   creator:creator(w.credits),partner240:w.owner==='partner'}
 }
 const groups=colsRaw.map(c=>({id:c.id,f:{path:colPath(c.id),basename:c.id},
  m:{type:'collection',...common(c),summary:c.summary,collectionMode:c.collectionMode,themeMode:c.themeMode}}))
 const works=[]
 for(const w of worksRaw){
  const st=(w.owner==='partner'?partnerRaw:meRaw).get(w.id)||{}
  works.push({id:w.id,f:{path:'Obras/'+w.id+'.md',basename:w.id},m:{
   type:'work',...common(w),anime174:w.anime174,studio174:w.studio174,tv174:w.tv174,
   collection:w.collection?colPath(w.collection):undefined,volume:w.volume,
   status:st.status,rating:st.rating,finished:st.finished,date:st.date,
   affinityRatedAt312:st.affinityRatedAt312,ratedAt625:st.ratedAt625,
   owned:st.owned,wishlist:st.wishlist,seasonRatings230:st.seasonRatings230}})
 }
 const all=api.applyThemes330([...groups,...works])
 const prefs=new Map(readTable(path.join(syncDir,'preferences')).map(r=>[r.id,r]))
 const me=prefs.get('me')||{},partner=prefs.get('partner')||{}
 const options=api.predictionSettings400({semantic810:reg,
  themeFavorites30:me.favorite||[],themeAvoided315:me.avoided||[],
  themeFavoritesPartner31:partner.favorite||[],themeAvoidedPartner315:partner.avoided||[]})
 const favorites=rows=>new Set([...rows.values()].filter(r=>r.favorite).map(r=>authorKeys.get('id:'+r.id)).filter(Boolean))
 const mine=favorites(meRaw),theirs=favorites(partnerRaw)
 options.favoriteAuthorOf=k=>mine.has(k)
 options.favoriteAuthorOfPartner=k=>theirs.has(k)
 return {works:all.filter(x=>x.m.type==='work'),groups:all.filter(x=>x.m.type==='collection'),options}
}

module.exports={api,buildFromSync}
if(require.main===module)(async()=>{
 const owner=args.find(a=>a.startsWith('--profile='))?.slice(10)??'me'
 if(!['me','partner'].includes(owner)||(!useSync&&owner!=='me'))throw Error('Use --sync --profile=me ou --sync --profile=partner.')
 const {works,groups,options}=useSync?buildFromSync():buildSynthetic()
 const t0=performance.now()
 const profile=api.tasteProfile400(works,groups,options)
 const fitMs=+(performance.now()-t0).toFixed(2)
 const cv=await api.crossvalidate400(works,groups,options,owner)
 const bt=await api.backtest400(works,groups,options,owner)
 const mCv=cv?.lab?.averages?.unified,mBt=bt?.lab?.averages?.unified
 const btItems=(bt?.items||[]).map(r=>({actual:r.actual,pred:r.lab.engines.unified.score,risk:r.lab.engines.unified.risk}))
 const out={
  source:useSync?'sync':'synthetic',...(useSync?{profile:owner}:{}),
  fitMs,
  meSamples:profile.models.me.samples.length,
  partnerSamples:profile.models.partner.samples.length,
  cv5x5:mCv?{n:mCv.n,mae:+mCv.mae.toFixed(4),bias:+mCv.bias.toFixed(4),auc:mCv.auc!=null?+mCv.auc.toFixed(4):null,top20:mCv.topHigh!=null?+mCv.topHigh.toFixed(4):null,tagGain:cv.tags815?+cv.tags815.gain.toFixed(4):null}:null,
  chrono:mBt?{n:mBt.n,mae:+mBt.mae.toFixed(4),bias:+mBt.bias.toFixed(4),auc:mBt.auc!=null?+mBt.auc.toFixed(4):null,top20:mBt.topHigh!=null?+mBt.topHigh.toFixed(4):null,spearman:spearman(btItems.map(x=>x.pred),btItems.map(x=>x.actual))!=null?+spearman(btItems.map(x=>x.pred),btItems.map(x=>x.actual)).toFixed(4):null,riskAuc:riskAuc(btItems)!=null?+riskAuc(btItems).toFixed(4):null,tagGain:bt.tags815?+bt.tags815.gain.toFixed(4):null}:null
 }
 console.log(JSON.stringify(out,null,2))
})().catch(e=>{console.error(e);process.exitCode=1})
