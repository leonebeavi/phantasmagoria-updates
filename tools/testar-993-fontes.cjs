'use strict'
// Sem acesso externo. Verifica o limite entre consultas manuais, automáticas e o cofre.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../core/main.js'),'utf8')
const sent=[],token='synthetic_993_'.repeat(3),code='9780306406157'
const obs={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},
 requestUrl:async req=>{sent.push(req);return {status:200,json:{totalItems:0}}}}
const api=Function('require','module',source+
 '\nreturn {googleRequest993,googleBooks993,bookFields993,writeAccess986,fetchCoverURL,wikiLanguage222,setApp(app){catalogApp993=app}}')(
 name=>{assert.equal(name,'obsidian');return obs},{exports:{}})
async function test(){
 const app={},auth={token},src='Google Books'
 const url='https://www.googleapis.com/books/v1/volumes?q=isbn:'+code
 api.setApp(app)
 assert.equal((await api.fetchCoverURL(url,true)).items.length,0)
 assert.equal((await api.googleBooks993(app,'Teste')).totalItems,0)
 assert.equal(sent.length,0)
 await api.writeAccess986(app,src,auth,undefined)
 await api.fetchCoverURL(url.replace(code,'9780306406158'),true)
 await api.fetchCoverURL(url.replace('isbn:'+code,'Teste'),true)
 await assert.rejects(api.googleBooks993(app,'Teste',()=>false))
 assert.equal(sent.length,0)
 await api.fetchCoverURL(url,true)
 assert.equal(sent.length,1)
 assert.equal(new URL(sent[0].url).origin,'https://www.googleapis.com')
 assert.equal(new URL(sent[0].url).searchParams.get('q'),'isbn:'+code)
 assert(!sent[0].url.includes(token))
 assert.equal(sent[0].headers['X-Goog-Api-Key'],token)
 const retryAt558=Date.now()+50000
 await assert.rejects(api.googleRequest993('Teste',auth,()=>true,async()=>{throw {status560:429,retryAt558,message:token}}),
  e=>e.status560===429&&e.retryAt558===retryAt558&&!String(e).includes(token)&&!JSON.stringify(e).includes(token))
 const row={id:'id-01',volumeInfo:{title:'Exemplo',industryIdentifiers:[{type:'ISBN_13',identifier:code},{type:'ISBN_10',identifier:'0306406152'}]}}
 assert.equal(api.bookFields993(row,code).isbn,code)
 row.volumeInfo.industryIdentifiers[1].identifier='0140140352'
 assert.equal(api.bookFields993(row,code),undefined)
 const P364=['Q150','Q5287','Q1860','Q150'].map(id=>({mainsnak:{datavalue:{value:{id}}}}))
 assert.equal(api.wikiLanguage222({claims:{P364}}).originalLanguage,'fr,ja,en')
 assert(!api.wikiLanguage222({claims:{P364:[...P364,{}]}}).originalLanguage)
 console.log('Fontes 9.9.3 · Chave, roteamento, cota, ISBN e originais verificados.')
}
test().catch(e=>{console.error(e);process.exitCode=1})
