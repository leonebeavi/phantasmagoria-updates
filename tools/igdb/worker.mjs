// Módulo para um Worker particular. Configure os três segredos pelo painel.
// Vínculo KV: IGDB_CACHE. Agendamento de validação: 0 * * * * (UTC).
// https://dev.twitch.tv/docs/authentication/validate-tokens/
// https://api-docs.igdb.com/
const fields = [
  'name','alternative_names.name','game_type.type','version_parent','parent_game','cover.image_id',
  'platforms.name','platforms.abbreviation','websites.url',
  'involved_companies.company.name','involved_companies.developer','involved_companies.porting','involved_companies.supporting',
  'release_dates.platform','release_dates.y','release_dates.date','release_dates.date_format.format',
  'release_dates.release_region.region','release_dates.status.name'
]
const twitch = 'https://id.twitch.tv/oauth2/'
const games = 'https://api.igdb.com/v4/games'
const panelKey = /^[A-Za-z0-9_-]{32,128}$/
const credential = /^[A-Za-z0-9._~-]{1,512}$/
const cacheKey = env => 'twitch-app:' + env.CLIENT_ID

function fail(status) { throw new Error('Falha na consulta', { cause: status }) }
function reply(body, status = 200) {
  const headers = { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' }
  if (status === 429) headers['Retry-After'] = '5'
  return Response.json(body, { status, headers })
}

async function authorize(request, env) {
  const auth = request.headers.get('Authorization') || ''
  const key = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  if (!panelKey.test(key)) fail(401)
  // Compara os resumos completos, sem interromper no primeiro caractere divergente.
  const hash = s => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  const [a,b] = await Promise.all([hash(key),hash(env.CHAVE_PAINEL)])
  const x = new Uint8Array(a), y = new Uint8Array(b)
  let diff = 0
  for (let i=0; i<x.length; i++) diff |= x[i] ^ y[i]
  if (diff !== 0) fail(401)
}

async function parse(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) fail(415)
  if (Number(request.headers.get('Content-Length')) > 2048) fail(413)
  if (!request.body) fail(400)
  const reader = request.body.getReader()
  const bytes = new Uint8Array(2048)
  let n = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (n + value.length > bytes.length) {
      await reader.cancel()
      fail(413)
    }
    bytes.set(value, n)
    n += value.length
  }
  let body
  try {
    const raw = new TextDecoder('utf-8', { fatal:true }).decode(bytes.subarray(0,n))
    // Um único campo, inclusive antes de JSON.parse descartar chaves repetidas.
    if (!/^\s*\{\s*"(?:check|title)"\s*:\s*(?:true|"(?:[^"\\]|\\.)*")\s*\}\s*$/.test(raw)) fail(400)
    body = JSON.parse(raw)
  } catch { fail(400) }
  if (body.check === true) return null
  const title = typeof body.title === 'string' && body.title.normalize('NFC').trim()
  if (!title || title.length > 200 || /[";\\\p{Cc}\u2028\u2029]|:\/\/|\[\[|\]\]/u.test(title)) fail(400)
  return title
}

async function call(url, options) {
  let response
  try {
    response = await fetch(url, { ...options, redirect:'error', signal:AbortSignal.timeout(8000) })
  } catch { fail(502) }
  if (response.status === 429) fail(429)
  if (response.status === 401) return null
  if (!response.ok) fail(502)
  try {
    const data = await response.json()
    if (!data) fail(502)
    return data
  } catch { fail(502) }
}

async function validate(env, token) {
  const info = await call(twitch + 'validate', { headers:{ Authorization:'OAuth ' + token } })
  if (!info) return 0
  if (info.client_id !== env.CLIENT_ID || info.user_id || !Number.isSafeInteger(info.expires_in)) fail(502)
  return info.expires_in
}

async function cached(env) {
  const item = await env.IGDB_CACHE.get(cacheKey(env), 'json')
  if (!item || typeof item.token !== 'string' || !credential.test(item.token) ||
      !Number.isSafeInteger(item.expiresAt) || item.expiresAt <= Date.now() + 60000) return null
  // Revalida no uso. A indisponibilidade temporária não autoriza emitir outro token.
  return await validate(env, item.token) > 60 ? item.token : null
}

async function issue(env) {
  // A Twitch emite outro token de aplicativo, sem refresh token.
  const data = await call(twitch + 'token', {
    method:'POST', headers:{ 'Content-Type':'application/x-www-form-urlencoded' },
    body:new URLSearchParams({ client_id:env.CLIENT_ID, client_secret:env.CLIENT_SECRET, grant_type:'client_credentials' }).toString()
  })
  const token = data?.access_token
  if (typeof token !== 'string' || !credential.test(token) || !Number.isSafeInteger(data.expires_in)) fail(502)
  const ttl = Math.min(data.expires_in, await validate(env, token)) - 60
  if (ttl < 60) fail(502)
  await env.IGDB_CACHE.put(cacheKey(env), JSON.stringify({token, expiresAt:Date.now()+ttl*1000}), {expirationTtl:ttl})
  return token
}

// A saída segue a lista pública do plugin, sem repassar campos extras nem erros externos.
function project(value, allowed) {
  if (Array.isArray(value)) return value.map(v=>project(v,allowed))
  if (!value || typeof value !== 'object') return null
  const record = {}
  if (Number.isSafeInteger(value.id)) record.id = value.id
  for (const path of allowed) {
    const key = path.split('.')[0]
    if (!Object.hasOwn(value,key) || Object.hasOwn(record,key)) continue
    if (key === path) {
      if (['string','number','boolean'].includes(typeof value[key])) record[key] = value[key]
    } else {
      const nested = allowed.filter(f=>f.startsWith(key+'.')).map(f=>f.slice(key.length+1))
      record[key] = project(value[key],nested)
    }
  }
  return record
}

async function search(env, token, title) {
  return call(games, {
    method:'POST',
    headers:{ 'Client-ID':env.CLIENT_ID, Authorization:'Bearer '+token, 'Content-Type':'text/plain', Accept:'application/json' },
    body:'search '+JSON.stringify(title)+'; fields '+fields.join(',')+'; limit 20;'
  })
}

export default {
  async fetch(request,env) {
    try {
      const url = new URL(request.url)
      if (url.protocol !== 'https:' || url.pathname !== '/' || url.search) fail(404)
      if (request.method !== 'POST') fail(405)
      if (!env.IGDB_CACHE || !panelKey.test(env.CHAVE_PAINEL) ||
          !env.CLIENT_ID || !credential.test(env.CLIENT_ID) ||
          !env.CLIENT_SECRET || !credential.test(env.CLIENT_SECRET)) fail(503)
      await authorize(request,env)
      const title = await parse(request)
      const prior = await cached(env)
      const token = prior || await issue(env)
      if (title === null) return reply({ok:true})
      let result = await search(env,token,title)
      if (result === null && prior) result = await search(env,await issue(env),title)
      if (!Array.isArray(result) || result.length > 20 || result.some(g=>!Number.isSafeInteger(g?.id))) fail(502)
      return reply(project(result,fields))
    } catch (error) {
      const status = [400,401,404,405,413,415,429,502,503].includes(error?.cause) ? error.cause : 503
      return reply({ok:false},status)
    }
  },
  async scheduled(_event,env) {
    // A rotina ociosa não emite token, não consulta jogos e não armazena títulos.
    try { await cached(env) } catch { throw new Error('Validação da sessão indisponível.') }
  }
}
