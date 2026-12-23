const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.324.js','utf8')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert})
vm.runInContext(src,ctx)
vm.runInContext(`(()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const pref={media:[],themes:[],deferred:[]}
 const make=(i,format='Livro',tag='Terror',rank=4)=>({x:{f:{path:'Fixture'+i+'.md',basename:'Fixture'+i},m:{type:'work',format,title:'Fixture'+i,creator:'Autor '+i,tags:[tag30(tag)],status:states[2]}},rank,when:'',reason:'Afinidade'})
 const mock={evaluate:x=>{const i=Number(x.f.basename.slice(7));return {score:5-i*.01,qualifies:i!==99,reason:'Tema '+i,owner:'me',authorKeys:[x.m.creator],media:oracleType206(x.m),sample:x.f.path}}}
 const visible=(rows,p=pref)=>pairedBuys324(curatedBuys31(rows,p,mock))
 for(const n of [0,1,2,3,5,6,7,13,14,17,18,19]){
  const plan=Array.from({length:n},(_,i)=>make(i))
  const raw=curatedBuys31(plan,pref,mock),original=JSON.stringify(raw)
  const paired=visible(plan)
  assert.equal(paired.length,raw.length-raw.length%2)
  eq(paired,raw.slice(0,paired.length))
  assert.equal(JSON.stringify(raw),original)
  assert.equal(Math.min(6,paired.length)%2,0)
 }
 const plan=[make(10,'Livro','Terror',0),make(0,'Livro'),make(1,'Livro'),make(2,'Mangá'),make(3,'Mangá','Fantasia'),make(4,'Livro','Fantasia'),make(99,'Livro')]
 eq(visible(plan).map(r=>r.x.f.basename),['Fixture10','Fixture0','Fixture1','Fixture2','Fixture3','Fixture4'])
 eq(visible(plan,{...pref,media:['Livros']}).map(r=>r.x.f.basename),['Fixture10','Fixture0','Fixture1','Fixture4'])
 eq(visible(plan,{...pref,themes:['Fantasia']}).map(r=>r.x.f.basename),['Fixture3','Fixture4'])
 eq(visible(plan,{...pref,deferred:[{path:plan[1].x.f.path,until:null}]}).map(r=>r.x.f.basename),['Fixture10','Fixture1','Fixture2','Fixture3'])
 assert.equal(visible([make(0)]).length,0)
 assert.equal(visible([make(0),make(99)]).length,0)
 const results=selfCheck();assert.equal(results.filter(x=>!x[1]).length,0)
 console.log('PASS pares: quantidade inicial/expandida, prefixo da classificação, prioridades, filtros de mídia/temas, adiamento, ausência de preenchimento artificial; '+results.length+'/'+results.length+' testes internos')
})()`,ctx)
assert(src.includes('buyNext291=pairedBuys324(recommended31).map(r=>r.x)'))
assert(src.includes("media=>pairedBuys324(curatedBuys31(home290.buy,{...pref,media},taste31)).length"))
assert(src.includes("},p,'buy')"))
