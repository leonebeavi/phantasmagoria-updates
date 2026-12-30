'use strict'
// Somente registros fictícios. A decisão deve ser estável com qualquer ordem de leitura.
const assert = require('node:assert/strict')
const source = require('node:fs').readFileSync(process.argv[2] || require('node:path').join(__dirname,'../core/main.js'),'utf8')
const obs = {Plugin:class {},Modal:class {},MarkdownRenderChild:class {},Component:class {},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}
const api = require('node:vm').runInNewContext(source + `
 ;({authors177,people177,matchAuthor982,project800,authorLinked272,complete666,reason222,missing666})
`,{module:{exports:{}},require(n){assert.equal(n,'obsidian');return obs},
 TextEncoder,TextDecoder,URL,crypto:require('node:crypto').webcrypto,ArrayBuffer,Uint8Array,setTimeout,clearTimeout})
function author(id,title,fields={}) {
 return {id,table:'authors',m:{type:'ph-author',creatorKey:id,title,...fields},
  f:{path:'Autores/'+id+'.md'},body:'',events:[]}
}
const work = (creator,partner240=false)=>({id:'obra1',table:'works',m:{type:'work',title:'Céu',creator,format:'Livro',partner240},
 f:{path:'Obras/Céu.md'},body:'',events:[]})
const left=author('alpha','Ana Sol',{personId202:'Q100',born:'1985-03-12',aliases:['Chama','Lume']})
const right=author('beta','Iara Luz',{personId202:'Q200',aliases:['Chama'],portrait:'x',summary:'Ficha completa'})
const other=author('gamma','ANA SOL',{personId202:'Q300',born:'1987',summary:'Outra pessoa'})
async function main(){
 const photo={path:'Anexos/Retratos/ficticio.jpg',extension:'jpg'}
 const photos=[photo]
 const vault={getAbstractFileByPath:p=>photos.find(f=>f.path===p),getFiles:()=>photos}
 const pending=(portrait,extra={})=>Array.from(api.missing666(vault,{title:'Ficha sintética',summary:'Teste',country:'Brasil',portrait,...extra}))
 for(const value of [photo.path,'[['+photo.path+']]','![['+photo.path+'|120]]','[[ficticio.jpg]]']){
  assert.deepEqual(pending(value),['nascimento'])
  assert.deepEqual(pending(value,{birthUnknown:true}),[])
 }
 assert.deepEqual(pending('[[ausente.jpg]]',{born:'1980'}),['retrato'])
 photos.push({...photo,path:'Anexos/Outros/ficticio.jpg'})
 assert.deepEqual(pending('[[ficticio.jpg]]'),['nascimento','retrato'])
 for(const rows of [[left,right],[right,left]]){
  const index=api.authors177(rows)
  assert.equal(index.find(' ana Sól '),left)
  assert.equal(index.find('alpha'),left)
  assert.equal(index.find('Chama'),undefined)
  assert.equal(index.resolve('Chama').state,'ambiguous')
  assert.equal(index.resolve('Lume').state,'alias')
  assert.equal(index.find('Lume'),undefined)
  assert.throws(()=>api.matchAuthor982(index,{title:'Chama'}),/identidade/)
  assert.throws(()=>api.matchAuthor982(index,{title:'Lume'}),/identidade/)
  assert.equal(api.matchAuthor982(index,{title:'Chama',personId202:'Q200'}),right)
  assert.equal(api.matchAuthor982(index,{title:'Lume',source:'https://www.wikidata.org/wiki/Q100'}),left)
  assert.throws(()=>api.matchAuthor982(index,{title:'Ana Sol',personId202:'Q300'}),/identidade/)
  assert.throws(()=>api.matchAuthor982(index,{title:'Ana Sol',born:'1986'}),/identidade/)
  assert.equal(api.matchAuthor982(index,{title:'Ana Sol',born:'1985'}),left)
  for(const r of rows)assert.equal(api.authorLinked272([...rows,work('Chama')],r.f),true)
  const initial=api.project800([...rows,work('Chama')],{})
  assert.equal(initial.cards.obra1.meta.credits[0].name,'Chama')
  assert.equal(initial.cards.obra1.meta.credits[0].id,undefined)
 }
 const old=api.project800([left,work('Ana Sol')],{})
 assert.equal(old.cards.obra1.meta.credits[0].id,left.id)
 for(const rows of [[left,other],[other,left]]){
  const index=api.authors177(rows)
  assert.equal(index.find('Ana Sol'),undefined)
  assert.equal(index.find('gamma'),other)
  assert.equal(api.people177(rows,[work('Ana Sol')],index).get('ana sol').f,undefined)
  assert.throws(()=>api.matchAuthor982(index,{title:'Ana Sol'}),/identidade/)
  const known=api.project800([...rows,work('Ana Sol')],{},old)
  assert.equal(known.cards.obra1.meta.credits[0].id,left.id)
  assert.equal(api.project800([...rows,work('Ana Sol',true)],{},old).cards.obra1.meta.credits[0].id,undefined)
  const core={app:{vault:{getMarkdownFiles:()=>rows.map(r=>r.f)}},meta:f=>rows.find(r=>r.f===f).m}
  await assert.rejects(api.complete666(core,'Ana Sol'),/Confira a autoria/)
  const local={...core,meta:f=>({...core.meta(f),personId202:undefined})}
  await assert.rejects(api.complete666(local,'alpha',left.f),/Confira a autoria/)
 }
 const japan=author('delta','Akira Mori',{country:'Japão',personId202:'Q400'})
 assert.equal(api.authors177([japan]).find('Mori Akira'),japan)
 const reversed=author('epsilon','Mori Akira',{country:'Japão',personId202:'Q500'})
 assert.equal(api.authors177([japan,reversed]).find('Mori Akira'),reversed)
 for(const label of ['Autoria ambígua','Pseudônimo a confirmar'])
  assert.equal(api.reason222({reason:label+' · dado privado'}),label)
 console.log('Autoria · homônimos, pseudônimos, conflitos, privacidade e vínculos do Sync OK')
}
main().catch(e=>{console.error(e);process.exitCode=1})
