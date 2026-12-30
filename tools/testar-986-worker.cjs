'use strict'

// Falsos serviços em memória. Nenhum acesso externo ou credencial do usuário.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {webcrypto} = require('node:crypto')

async function run() {
  if (!globalThis.crypto) globalThis.crypto = webcrypto
  const file = pathToFileURL(path.join(__dirname,'igdb/worker.mjs')).href
  const worker = (await import(file)).default
  const core = fs.readFileSync(process.argv[2] || path.join(__dirname,'../core/main.js'),'utf8')
  const section = core.match(/async function igdb983\([\s\S]*?const fields\s*=\s*\[([^\]]+)\]/)
  assert.ok(section, 'Verifique os campos públicos de igdb983')
  const fields = [...section[1].matchAll(/'([^']+)'/g)].map(m=>m[1]).join(',')
  let saved, reads = 0, writes = 0, issues = 0, validates = 0, searches = 0
  const env = {
    CLIENT_ID:'abc123client', CLIENT_SECRET:'sigilo-simulado', CHAVE_PAINEL:'k'.repeat(48),
    IGDB_CACHE: {
      async get(key,format) {
        reads++
        assert.equal(key,'twitch-app:'+env.CLIENT_ID)
        assert.equal(format,'json')
        return saved && JSON.parse(saved)
      },
      async put(key,data,options) {
        writes++
        assert.deepEqual(Object.keys(JSON.parse(data)).sort(),['expiresAt','token'])
        assert.equal(options.expirationTtl,3540)
        assert.equal(key,'twitch-app:'+env.CLIENT_ID)
        saved=data
      }
    }
  }
  const name='Jogo Sintético: O Retorno'
  const okGame={id:1,name,cover:{image_id:'capa123'},platforms:[{id:2,name:'Teste'}],
    involved_companies:[{company:{id:3,name:'Empresa'},developer:true,porting:false}],
    release_dates:[{date_format:{format:'YYYY'},release_region:{region:'Worldwide'},y:2021}]}
  let gameStatus=[], tokenStatus=200, validateStatus=200, badClient=false, badResult=false
  const sampleToken=()=>'aplicativo-teste-'+issues
  const fakeError = status=>Response.json({error:'conteudo-privado-simulado'},{status})
  globalThis.fetch = async (url,opts)=>{
    assert.equal(opts.redirect,'error')
    if (url==='https://id.twitch.tv/oauth2/token') {
      issues++
      assert.equal(opts.method,'POST')
      assert.deepEqual(Object.fromEntries(new URLSearchParams(opts.body)),{
        client_id:env.CLIENT_ID,client_secret:env.CLIENT_SECRET,grant_type:'client_credentials'
      })
      if(tokenStatus!==200)return fakeError(tokenStatus)
      return Response.json({access_token:sampleToken(),expires_in:3600})
    }
    if(url==='https://id.twitch.tv/oauth2/validate'){
      validates++
      assert.equal(opts.headers.Authorization,'OAuth '+sampleToken())
      if(validateStatus!==200){
        const status=validateStatus
        validateStatus=200
        return fakeError(status)
      }
      return Response.json({client_id:badClient?'outro':env.CLIENT_ID,expires_in:3600})
    }
    assert.equal(url,'https://api.igdb.com/v4/games')
    assert.equal(opts.method,'POST')
    assert.equal(opts.headers.Authorization,'Bearer '+sampleToken())
    assert.equal(opts.headers['Client-ID'],env.CLIENT_ID)
    assert.equal(opts.body,'search '+JSON.stringify(name)+'; fields '+fields+'; limit 20;')
    searches++
    const code=gameStatus.shift()||200
    if(code!==200)return fakeError(code)
    if(badResult)return Response.json({error:env.CLIENT_SECRET})
    return Response.json([{...okGame,cover:{...okGame.cover,url:'ignorar'},extra:env.CLIENT_SECRET,
      platforms:[{...okGame.platforms[0],token:sampleToken()}]}])
  }
  async function post(input,status=200,options={}) {
    const method=options.method||'POST'
    const req = new Request(options.url||'https://painel.invalid/',{method,
      headers:{Authorization:'Bearer '+(options.key??env.CHAVE_PAINEL),'Content-Type':options.type||'application/json'},
      body:method==='POST'?(typeof input==='string'?input:JSON.stringify(input)):undefined})
    const response = await worker.fetch(req,options.env||env)
    assert.equal(response.status,status)
    assert.equal(response.headers.get('Cache-Control'),'no-store')
    assert.equal(response.headers.has('Access-Control-Allow-Origin'),false)
    const body = await response.json()
    assert.deepEqual(body,status===200?(input.check?{ok:true}:[okGame]):{ok:false})
  }
  const check={check:true}, lookup={title:name}
  await post(check,405,{method:'GET'})
  await post(check,404,{url:'http://painel.invalid/'})
  await post(check,404,{url:'https://painel.invalid/outro'})
  await post(check,415,{type:'text/plain'})
  await post(check,401,{key:'x'.repeat(48)})
  await post(check,503,{env:{...env,CLIENT_SECRET:''}})
  await post({title:'x'.repeat(2049)},413)
  for (const invalid of ['{','{"title":"a","title":"b"}',{},[],{check:false},{check:true,title:name},
    {title:' '},{title:42},{title:'x'.repeat(201)},{title:'" ; fields *'},{title:'x; limit 500'},
    {title:'https://site.invalid'}, {title:'x\ny'},{title:name,limit:100}]) await post(invalid,400)
  assert.equal(reads+issues+searches,0)

  await worker.scheduled({},env)
  assert.equal(issues,0)
  await post(check)
  assert.deepEqual([issues,validates,searches,writes],[1,1,0,1])
  await worker.scheduled({},env)
  assert.deepEqual([issues,validates,searches,writes],[1,2,0,1])
  await post(lookup)
  assert.deepEqual([issues,validates,searches,writes],[1,3,1,1])
  assert.ok(!saved.includes(name))
  validateStatus=429
  await post(lookup,429)
  badClient=true
  await post(check,502)
  badClient=false
  validateStatus=503
  await post(check,502)
  gameStatus=[429]
  await post(lookup,429)
  assert.equal(issues,1)

  validateStatus=401
  await post(check)
  assert.equal(issues,2)
  gameStatus=[401,200]
  await post(lookup)
  assert.equal(issues,3)
  gameStatus=[401,401]
  await post(lookup,502)
  assert.equal(issues,4)
  badResult=true
  await post(lookup,502)
  badResult=false
  saved=JSON.stringify({...JSON.parse(saved),expiresAt:0})
  await post(lookup)
  assert.equal(issues,5)
  assert.equal(writes,5)
  saved=null
  tokenStatus=401
  await post(check,502)
  tokenStatus=429
  await post(check,429)
  assert.equal(writes,5)
  globalThis.fetch=async()=>{throw Error(env.CLIENT_SECRET)}
  await post(lookup,502)
  await post(check,503,{env:{...env,IGDB_CACHE:{get:async()=>{throw Error(env.CLIENT_SECRET)}}}})
  console.log('Worker IGDB · acesso, contrato de busca, validade, limites e erros simulados OK')
}

run().catch(error=>{ console.error(error); process.exitCode=1 })
