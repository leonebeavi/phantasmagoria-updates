'use strict'
// node tools/testar-986-logo.cjs core/main.js
// Transporte, armazenamento, formas e decodificador simulados. Nenhum recurso externo.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const start=source.indexOf('// LOGO986_START'),end=source.indexOf('// LOGO986_END',start)
assert(start>=0&&end>start)
const calls=[],store=new Map(),live=new Set()
class Url extends URL{
 static createObjectURL(blob){live.add(blob);return blob}
 static revokeObjectURL(blob){assert(live.delete(blob))}
}
class Image{
 async decode(){
  if((await this.src.text()).includes('broken'))throw Error()
  this.naturalWidth=this.naturalHeight=8
 }
}
const svg=body=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8">'+body+'</svg>'
const valid=svg('<defs><linearGradient id="a"><stop offset="0"/></linearGradient></defs><rect width="8" height="8" fill="url(#a)"/>')
let reply
async function requestUrl(req){
 calls.push(req)
 return reply(new URL(req.url))
}
const asset=text=>({status:200,arrayBuffer:new TextEncoder().encode(text).buffer})
const page=text=>({status:200,text})
const app={loadLocalStorage:k=>store.get(k),saveLocalStorage:(k,v)=>store.set(k,v)}
const api=vm.runInNewContext(source.slice(start,end)+'\n;({logoTMDB986,brandBlob986})',
 {requestUrl,URL:Url,Blob,TextDecoder,atob,btoa,Image,setTimeout,clearTimeout})
async function run(){
 const load=()=>api.logoTMDB986(app)
 const cdn='files.readme.io',external='https://'+cdn+'/fixture-tmdb-logo.svg'
 const html='<img src="'+external+'"><a href="//invalid.test/logos/x.svg"></a><img src="/logos/short.svg">'
 reply=u=>u.pathname.endsWith('.svg')?asset(valid):page(html)
 const [first,second]=await Promise.all([load(),load()])
 assert.equal(first,second)
 assert.equal(first.type,'image/svg+xml')
 assert.equal(await first.text(),valid)
 assert.equal(calls.length,2)
 assert.equal(store.size,1)
 assert.equal(typeof [...store.values()][0],'string')
 assert.equal(await (await load()).text(),valid)
 assert.equal(calls.length,2)
 assert.equal(live.size,0)
 const [key]=store.keys()
 const bad=svg('<script>bad()</script>')
 store.set(key,btoa(bad))
 reply=u=>u.hostname==='developer.themoviedb.org'?page('<meta property="og:image" content="'+external+'">'):
  u.hostname===cdn?asset(valid):{status:403}
 assert.equal(await (await load()).text(),valid)
 assert.equal(new URL(calls.at(-1).url).hostname,cdn)
 assert.equal(calls.filter(r=>new URL(r.url).hostname===cdn).length,1)
 store.clear()
 reply=u=>u.pathname.endsWith('.svg')?asset(bad):page(html)
 await assert.rejects(load(),/logotipo oficial/)
 assert.equal(store.size,0)
 assert(calls.every(r=>r.method==='GET'&&!r.headers&&!r.body&&!r.url.includes('invalid.test')))
 for(const raw of [bad,svg('<g onload="bad()"/>'),svg('<image href="//invalid.test/x"/>'),
  svg('<use href="//invalid.test/x"/>'),svg('<style>@import "x";</style>'),
  svg('<path style="fill:url(//invalid.test/x)"/>'),svg('<foreignObject/>'),svg('<desc>broken</desc>'),
  '<!DOCTYPE svg>'+valid,'<html></html>','x'.repeat(1048577)]){
  await assert.rejects(api.brandBlob986(new TextEncoder().encode(raw)))
 }
 assert.equal(live.size,0)
 console.log('9.8.6 · Marca local · descoberta oficial, cópia validada, alternativa, isolamento e descarte OK')
}
run().catch(e=>{console.error(e);process.exitCode=1})
