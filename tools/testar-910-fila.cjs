// Teste exclusivamente sintético. Execute com node tools/testar-910-fila.cjs
'use strict'
const assert=require('node:assert/strict')
const {buildQueue}=require('./fila-910.cjs')
const sizes={works:8,authors:4,collections:2,editions:2,me:4,partner:2,history_me:4,history_partner:2,preferences:1,affinity_me:4,affinity_partner:2,concepts:4}
const now='2026-02-15T15:00:00Z'
function fixture(change=()=>{}) {
  const book=(title,volume)=>({owner:'me',title,volume,collection:'group',format:'Livro',edition:'A',publisher:'Editora de teste'})
  const records={
    works:{
      owned:book('Primeiro','1'),
      next:{...book('Segundo','2'),isbn:'9780000000002',shopLinks639:['https://test.invalid/livro/2','https://www.amazon.com.br/s?k=invalido']},
      later:{...book('Terceiro','3'),releaseStatus:'announced',asin:'B00000000A'},
      toy:{owner:'me',title:'Modelo',format:'LEGO',productCode:'123'},
      film:{owner:'me',title:'Filme',format:'Filme',shopLinks639:['https://test.invalid/filme?token=invalido','http://test.invalid/filme','https://test.invalid/filme?utm_source=teste']},
      game:{owner:'partner',title:'Jogo de teste',format:'Jogo',platform:'Steam',steamAppId:'123'},
      removed:{deleted:true}
    },
    collections:{group:{title:'Série de teste',owner:'me',collectionMode:'serial'}},
    editions:{next:{edition700:'e2',work700:'w2'}},
    me:{owned:{wishlist:true,owned:true},next:{wishlist:true,owned:false},later:{wishlist:true},toy:{wishlist:true},film:{wishlist:true},removed:{deleted:true}},
    partner:{game:{wishlist:true}},
    affinity_me:{next:{profile:'me',rank:1},later:{profile:'me',rank:1},toy:{profile:'me',rank:5}},
    preferences:{me:{v:1},partner:{v:1},common:{v:1}}
  }
  change(records)
  const tables={},files={'sync/manifest.json':{schema:'phantasmagoria/sync/1',minor:2,tables}}
  for(const [table,n] of Object.entries(sizes)) {
    const grouped=Array.from({length:n},()=>[])
    for(const [id,data] of Object.entries(records[table]||{})){
      let h=2166136261
      for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)
      grouped[(h>>>0)%n].push({$id:id,...data})
    }
    tables[table]=grouped.map((list,i)=>{
      if(list.length){
        const columns=[...new Set(list.flatMap(x=>Object.keys(x)))]
        files['sync/'+table+'/'+i+'.json']={columns,rows:list.map(x=>columns.map(k=>x[k]??null))}
      }
      return list.length
    })
  }
  return files
}
const read=files=>async path=>{
  assert.match(path,/^sync\/(?:manifest\.json|(?:me|partner|works|collections|editions|preferences|affinity_me|affinity_partner)\/\d+\.json)$/)
  assert.ok(files[path])
  return files[path]
}
const run=(change,options)=>buildQueue(read(fixture(change)),{now,...options})
const get=(rows,id)=>rows.find(x=>x.id===id)
async function main(){
  const q=await run()
  assert.equal(q.length,4)
  assert.equal(q[0].id,'next')
  assert.deepEqual(get(q,'next').defaults,['https://www.amazon.com.br/dp/0000000000','https://test.invalid/livro/2'])
  assert.equal(get(q,'later').defaults[0],'https://www.amazon.com.br/dp/B00000000A')
  assert.equal(get(q,'later').releaseStatus,'announced')
  const launched=await run(d=>{d.works.toy.release='2099-05-01'},{excludeUnreleased:true})
  assert.equal(get(launched,'later'),undefined)
  assert.equal(get(launched,'toy'),undefined)
  assert.equal(launched.length,2)
  assert.equal(get(q,'next').identifiers.editionId,'e2')
  assert.equal(get(q,'toy').priority,0)
  assert.equal(get(q,'film'),undefined)
  const links=await run(d=>{ d.works.film.format='Quadrinho' })
  assert.deepEqual(get(links,'film').defaults,['https://test.invalid/filme'])
  for(const profile of ['me','partner']) for(const format of ['Anime','Série','Filme']){
    const mixed=await run(d=>{
      d.works.video={owner:profile,title:'Vídeo de teste',format}
      d[profile].video={wishlist:true,favorite:true}
    },{rarity:{profiles:{[profile]:{rows:[{id:'video',checkedAt:now}]}}}})
    assert.deepEqual(mixed,q)
  }
  assert.deepEqual(get(q,'game').defaults,['https://store.steampowered.com/app/123/'])
  assert.equal(get(q,'game').profile,'partner')
  assert.equal(new Set(q.map(x=>x.identity)).size,q.length)
  const rarity={profiles:{me:{rows:[{id:'later',checkedAt:now},{id:'toy',checkedAt:'2026-01-01T15:00:00Z'}]}}}
  const flagged=await run(undefined,{rarity})
  assert.equal(flagged[0].id,'next')
  assert.equal(get(flagged,'film'),undefined)
  assert.equal(get(flagged,'toy').priority,get(q,'toy').priority)
  const series=async (mutate,reason,sources=[])=>{
    const entries=await run(d=>{
      d.works.later.volume='10'
      d.me.later.favorite=true
      d.affinity_me.later.rank=5
      mutate(d)
    },{rarity:{profiles:{me:{rows:reason?[{id:'later',reason,sources,checkedAt:now}]:[]}}}})
    return entries.filter(x=>x.seriesKey).map(x=>x.id)
  }
  const plain=()=>{}, two=['https://panini.com.br/p','https://www.estantevirtual.com.br/p']
  assert.deepEqual(await series(plain,'limitedAvailability',two),['next','later'])
  assert.deepEqual(await series(plain,'limitedAvailability',[...two,'https://www.magazineluiza.com.br/p']),['next','later'])
  assert.deepEqual(await series(plain,'limitedAvailability',[...two,'https://www.travessa.com.br/p']),['later','next'])
  assert.deepEqual(await series(plain,'outOfPrint'),['later','next'])
  assert.deepEqual(await series(d=>{d.me.owned.owned=false}),['owned','next','later'])
  assert.deepEqual(await series(d=>{d.me.next.owned=true}),['later'])
  assert.deepEqual(await series(d=>{d.collections.group.collectionMode='independent'}),[])
  assert.deepEqual(await series(d=>{delete d.collections.group.collectionMode}),['next','later'])
  const adjusted=await run(d=>{d.me.later.favorite=true;d.works.later.shopLinks639=['https://test.invalid/livro/3']})
  assert.equal(adjusted[0].id,'next')
  assert.ok(get(adjusted,'later').priority>get(q,'later').priority)
  assert.equal(get(q,'later').identity,get(adjusted,'later').identity)
  const switched=await run(d=>{d.works.later.edition='B';d.me.next.owned=true})
  assert.notEqual(get(q,'later').identity,get(switched,'later').identity)
  assert.equal(get(switched,'next'),undefined)
  assert.equal(get(switched,'later').priority,get(q,'next').priority)
  for(const change of [
    d=>delete d.works.game,d=>{d.works.game.owner='me'},d=>{d.me.toy.wishlist='sim'},
    d=>{d.affinity_me.next.profile='partner'},d=>{d.collections.group.owner='partner'}
  ])await assert.rejects(run(change),/inconsistência/)
  for(const mutate of [
    f=>f['sync/manifest.json'].tables.me.pop(),
    f=>{f['sync/manifest.json'].minor=8},
    f=>{const p=Object.keys(f).find(x=>x.includes('/works/'));f[p].rows.pop()},
    f=>{const p=Object.keys(f).find(x=>x.includes('/me/'));f[p].columns[0]='id'},
    f=>{const p=Object.keys(f).find(x=>x.includes('/works/'));f[p].rows[0][0]='__proto__'}
  ]){const f=fixture();mutate(f);await assert.rejects(buildQueue(read(f)),/inconsistência/)}
  console.log('OK · Fila 9.1 · perfis, cobertura, vínculos, ordem, destinos e integridade')
}
main().catch(err=>{console.error(err);process.exitCode=1})
