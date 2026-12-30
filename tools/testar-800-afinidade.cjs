'use strict'
// node tools/testar-800-afinidade.cjs caminho/main.js
// Nenhum acesso ao vault, à rede ou a credenciais.
const assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync(process.argv[2]||'main.js','utf8')
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{}}
const api=new Function('require','module',code+'\nreturn {recentWeight975,tasteDate312,preferences800,applyPrefs800,readTraits800,setTraits800,derive800,tasteProfile400,predictionSettings400,applyThemes330,view700,authors177,tag30}')(name=>name==='obsidian'?obs:require(name),{exports:{}})
const {preferences800,applyPrefs800,readTraits800,setTraits800,derive800,tasteProfile400,predictionSettings400,applyThemes330,view700,authors177,tag30}=api
const day='2026-12-27',weights={favoriteAuthors:12,authors:13,themes:45,recent:30}
const settings={themeFavorites30:['Terror'],themeAvoided315:['Comédia'],themeFavoritesPartner31:['Comédia'],themeAvoidedPartner315:[],tasteMode400:'auto',tasteWeights352:{...weights,secret:'PRIVADO'},stars12:[['@autor/exemplo','ph-author'],['Obras/x.md','work']],token:'PRIVADO'}
const prefs=preferences800(settings)
assert.deepEqual(prefs,{me:{favorite:['Terror'],avoided:['Comédia']},partner:{favorite:['Comédia'],avoided:[]},common:{mode:'auto',weights}})
assert.deepEqual(preferences800({}),{me:{},partner:{},common:{}})
const preserved=structuredClone(settings)
applyPrefs800(preserved,prefs)
assert.equal(preserved.tasteWeights352.secret,'PRIVADO')
applyPrefs800(preserved,preferences800({}))
assert.equal(preserved.tasteWeights352.secret,'PRIVADO')
assert.deepEqual(preferences800(preserved),preferences800({}))
const dest={token:'PRIVADO'}
applyPrefs800(dest,prefs)
assert.deepEqual(preferences800(dest),prefs);assert.equal(dest.token,'PRIVADO')
for(const invalid of [
 {...prefs,me:{favorite:['Terror'],avoided:['Terror']}},
 {...prefs,me:{favorite:['Terror','Terror']}},
 {...prefs,partner:{avoided:['PRIVADO']}},
 {...prefs,partner:{review:'PRIVADO'}},
 {...prefs,common:{mode:'default'}},
 {...prefs,common:{weights:{...weights,recent:-1}}},
 {...prefs,common:{weights:{...weights,secret:'PRIVADO'}}},
 {...prefs,common:{mode:'manual',weights:[]}},
 {...prefs,partner:null}, {...prefs,partner:{deleted:true}}, {...prefs,unknown:{}}
]){
 const before=structuredClone(dest)
 assert.throws(()=>applyPrefs800(dest,invalid),{code:'integrity'});assert.deepEqual(dest,before)
}
const row=(id,m={})=>({id,f:{path:'Obras/'+id+'.md'},m:{type:'work',title:id,format:'Livro',tags:[tag30('Terror')],creator:'Exemplo',status:'Pendente',cover:'PRIVADO',review:'PRIVADO',...m}})
const traits=[-1,1,0,-1,0,0,1,1],work=row('x')
setTraits800(settings,'me',work.f.path,traits)
assert.equal(readTraits800(settings,'partner',work.f.path),undefined)
assert.deepEqual(readTraits800(settings,'me',work.f.path),traits)
assert.throws(()=>setTraits800(settings,'me',work.f.path,[...traits,'PRIVADO']),{code:'integrity'})
setTraits800(settings,'me',work.f.path,undefined)
assert.equal(readTraits800(settings,'me',work.f.path),undefined)
setTraits800(settings,'me',work.f.path,traits)
const rating=(value)=>({rating:value,status:'Concluído',finished:'2026-12-01'})
const group=row('g',{type:'collection',collectionMode:'serial',themeMode:'shared',tags:[tag30('Fantasia')],partner240:true})
const author=row('author',{type:'ph-author',title:'Exemplo',portrait:'PRIVADO',hearts:5})
const edition={edition700:'A',work700:'work',rev700:'rev'}
const corpus=[work,group,author,row('item',{format:'LEGO'}),row('gift',{format:'Figures'}),
 row('a',{...edition,hub700:['A','B'],...rating(3)}),row('b',{...edition,edition700:'B'}),
 row('p',{partner240:true}),row('p1',{...rating(2),collection:group.f.path,volume:1}),row('p2',{...rating(2),collection:group.f.path,volume:2}),
 ...Array.from({length:12},(_,i)=>row('s'+i,{...rating(i%3?4:1),tags:[tag30(i%3?'Terror':'Comédia')]}))]
async function crosscheck(rows,settings){
 const out=await derive800(rows,settings,day),all=applyThemes330(structuredClone(rows))
 const authors=authors177(all.filter(x=>x.m.type==='ph-author'))
 const works=view700(all).culture.filter(x=>x.m.type==='work'),groups=all.filter(x=>x.m.type==='collection')
 const model=tasteProfile400(works,groups,{...predictionSettings400(settings),durationWorks:works,keyOf:authors.key,favoriteAuthorOf:k=>k==='exemplo',today:day})
 for(const x of works.filter(x=>x.m.format==='Livro')){
  const expected=model.evaluate(x),r=out['affinity_'+expected.owner][x.id]
  assert.equal(r.profile,expected.owner)
  assert.equal(r.engine,expected.engine);assert.equal(r.confidence,expected.confidence)
  assert.equal(r.day,day);assert.equal(r.samples,expected.samples)
  assert.ok(Math.abs(expected.score-r.score)<1e-6)
  assert.ok(Math.abs(expected.rankScore-r.rank)<1e-6)
  for(const [k,n] of Object.entries(expected.contributions))assert.ok(Math.abs(n-r.components[k])<1e-6)
 }
 return out
}
;(async()=>{
 const saved=structuredClone(corpus),out=await crosscheck(corpus,settings)
 // Dados narrativos legados devem ser inertes, mesmo com evidências nos dois polos.
 const legacy=structuredClone(settings)
 for(const [i,item] of corpus.entries())if(item.m.type==='work'){
  setTraits800(legacy,'me',item.f.path,Array(8).fill(i%2?1:-1))
  setTraits800(legacy,'partner',item.f.path,Array(8).fill(i%2?-1:1))
 }
 const clean={...settings,traits600:undefined}
 assert.deepEqual(await derive800(corpus,legacy,day),await derive800(corpus,clean,day))
 assert.equal(Object.keys(out.affinity_me).some(id=>'narrative600' in out.affinity_me[id].components),false)
 assert.doesNotMatch(code,/function traitsEditor600\(/)
 assert.deepEqual(corpus,saved)
 assert.doesNotMatch(JSON.stringify(out),/PRIVADO|Obras\/|review|hearts|\.md|portrait|Exemplo/)
 assert.deepEqual(Object.keys(out.affinity_partner).sort(),['p','p1','p2'])
 assert.equal(out.affinity_partner.p.samples,1)
 assert.equal(out.affinity_partner.p1.samples,0)
 assert.equal(out.affinity_me.x.samples,13)
 for(const key of ['p','p1','p2','b','author','g','item','gift'])assert.equal(out.affinity_me[key],undefined)
 const replay=await derive800(corpus,settings,day)
 assert.equal(JSON.stringify(replay),JSON.stringify(out))
 replay.affinity_me.x.components.media=99
 assert.deepEqual(await derive800(corpus,settings,day),out)
 // Compatibilidade retroativa: tasteMode400:'manual' legado é aceito em preferences800, mas o motor 9.7 permanece unificado e automático.
 const manual=await crosscheck(corpus,{...settings,tasteMode400:'manual'})
 const noStars=await derive800(corpus,{...settings,stars12:[]},day)
 assert.equal(noStars.affinity_me.x.components.favoriteAuthors,0)
 assert.ok(out.affinity_me.x.components.favoriteAuthors>0)
 assert.notEqual(noStars.affinity_me.x.components.authors,0)
 assert.equal(noStars.affinity_me.x.components.authors,out.affinity_me.x.components.authors)
 assert.equal(out.affinity_me.x.components.media,0)
 const contrasts=[row('good',{creator:'A'}),row('bad',{creator:'B'}),row('new',{creator:'C'}),row('high',{creator:'A',...rating(5)}),row('low',{creator:'B',...rating(1)})]
 const scores=(await derive800(contrasts,{...settings,stars12:[]},day)).affinity_me
 assert.ok(scores.good.components.authors>0 && scores.bad.components.authors<0)
 assert.equal(scores.new.components.authors,0)
 assert.equal(scores.high.components.authors,0)
 assert.ok(scores.good.score>scores.new.score && scores.new.score>scores.bad.score)
 // Um crédito sem nenhuma avaliação não dilui o efeito dos demais.
 const multiple=structuredClone(contrasts)
 multiple[0].m.creator='A; C'
 const multi=(await derive800(multiple,{...settings,stars12:[]},day)).affinity_me
 assert.equal(multi.good.components.authors,scores.good.components.authors)
 const probe={authors:['a'],themes:['Curto'],concepts810:[]}
 const other={...probe,authors:['b'],timing:{weight:1},x:{m:{status:'Concluído'}}}
 assert.equal(api.recentWeight975(probe,other),0)
 other.authors=['a']
 assert.equal(api.recentWeight975(probe,other),.25)
 other.x.m.status='Abandonado'
 assert.equal(api.recentWeight975(probe,other),.125)
 assert.equal(api.tasteDate312({date:'2026-11-12'},day).weight,.5)
 assert.equal(api.tasteDate312({date:'2026-08-28'},day).weight,0)
 const asFilm=structuredClone(corpus)
 asFilm.find(x=>x.id==='x').m.format='Filme'
 const filmOut=await derive800(asFilm,settings,day)
 assert.equal(filmOut.affinity_me.x.score,out.affinity_me.x.score)
 assert.equal(filmOut.affinity_me.x.risk,out.affinity_me.x.risk)
 assert.deepEqual(noStars.affinity_partner,out.affinity_partner)
 assert.equal(manual.affinity_me.x.engine,'unified')
 assert.equal(manual.affinity_me.x.algorithm,'9.7')
 assert.equal(manual.affinity_me.x.score,out.affinity_me.x.score)
 const changed=structuredClone(corpus)
 changed.find(x=>x.id==='s0').m.rating=5
 const again=await crosscheck(changed,settings)
 assert.notEqual(again.affinity_me.x.score,out.affinity_me.x.score)
 assert.deepEqual(again.affinity_partner,out.affinity_partner)
 const future=await derive800(changed,settings,'2026-12-28')
 assert.equal(future.affinity_me.x.day,'2026-12-28')
 await assert.rejects(()=>derive800([...corpus,row('x',{partner240:true})],settings,day),{code:'integrity'})
 await assert.rejects(()=>derive800([row('__proto__')],settings,day),{code:'integrity'})
 await assert.rejects(()=>derive800(corpus.filter(x=>x.id!=='a'),settings,day),{code:'integrity'})
 console.log('GitHub Sync · Preferências, isolamento, predição oficial, recálculo e privacidade OK.')
})().catch(e=>{console.error(e);process.exitCode=1})
