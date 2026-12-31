#!/usr/bin/env node
'use strict'

// Apenas suítes compatíveis com core/. As históricas não entram por glob.
const { spawnSync } = require('node:child_process')
const { existsSync } = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const core = path.join(root, 'core')
const fromRoot = new Set(['auditoria-sync', '930-sync'])
const browser = new Set([
  '1001-nota-interface',
  '995-interface', '999-falhas-interface', '9910-previa',
  '993-idiomas', '993-books', '993-anilist',
  'onda2-interface', 'onda3-interface', '984-lixeira', '987-interface', '988-metadados', '989-compacto', '9810-preencher', '9811-sugestoes', '9811-revisao', '9812-aparelho',
  '704-ficha', '705-capas', '706-capas', '800-interface', '810-interface', '811-editor', '814-atalho', '814-barra',
  '815-diagnostico', '815-manual', '820-interface', '821-interface',
  '821-rapido', '822-diagnostico', '830-imagens', '831-imagens', '831-sistema',
  '911-recomendado', '917-guia', '920-jogos', '931-inicio', '971-afinidades-ui', '974-curadoria', 'abandono', 'barras', 'cliques-imagens', 'diario-editor', '951-rotacao', '10212-navegacao'
])
const groups = new Map([
  ['sync', [
    'onda2-identidade', 'onda2-validacao', 'onda2-dispensas', 'onda2-interface',
    'onda2-autoria', 'onda2-campos', 'onda2-recuperacao',
    'onda3-cache', 'onda3-tmdb', 'onda3-igdb', 'onda3-interface', '984-lixeira',
    '986-acesso', '986-logo', '986-worker', '987-fila', '987-interface', '988-metadados', '988-wikidata', '989-compacto', '9810-preencher', '989-decisoes', '9810-precisao',
    '9811-anuncios', '9811-identidade', '9811-compatibilidade', '9811-revisao', '9812-fontes', '9812-aparelho', '9812-limites', '9813-impressos',
    'onda1-diagnostico', 'onda1-sync', 'onda1-vinculos', 'onda1-indice', '9818-sessao',
    '993-idiomas', '993-books', '993-anilist', '993-fontes', '993-duracao', '993-tmdb',
    '995-interface', '995-seguranca', '995-sessao',
    '998-autores', '998-fontes', '998-datas',
    '999-falhas-interface', '999-tentativas',
    '9910-episodios', '9910-idiomas', '9910-previa',
    '994-cadastro', '994-capas', '994-metadados', '994-fila',
    '800-transporte', '800-sync', '810-sync', '821-integracao', '821-exportar',
    '821-datas', '971-lancamentos', '937-correcoes', '823-vinculos', '835-horarios', 'platina-sync', ...fromRoot,
    '821-rapido', '821-interface'
  ]],
  ['imagens', [
    '820-assets', '822-pedido', '820-interface', '822-diagnostico',
    '830-imagens', '831-imagens', '831-sistema', 'cliques-imagens', '951-rotacao'
  ]],
  ['afinidade', [
    '1001-nota', '1001-nota-interface',
    '800-afinidade', '810-afinidade', '810-classificacao', '811-temas', '1038-extensao',
    '812-afinidade', '812-frequencia', '812-listas', 'afinidade-cache', 'afinidade-temporal', '1000-continuidade', '1000-prospectivo', '1000-cronologico', 'bench-afinidade', '815-afinidade', '815-manual', '815-diagnostico', '9811-sugestoes', '940-descoberta', 'motivos',
    '810-interface', '811-editor', '917-guia', '931-inicio', '971-afinidades-ui'
  ]],
  ['curadoria', [
    '1025-boxes-curadoria', '990-continuidade', '9819-publicacao', '9819-ofertas', '9819-precos',
    'aposentadoria-vtex', '900-curadoria', '902-hover-preco', '903-curadoria', '904-raridade',
    '910-cobertura', '910-evidencias', '910-fila', '910-retomada',
    '915-curadoria', 'prazo-steam', 'destaques-diarios', 'destaques-painel', '917-conclusao', 'links', 'pesquisa-wishlist',
    'evidencias-mensais', 'fila-mensal', 'rodada-mensal', 'diagnostico-mensal',
    'resumo-curadoria', '911-recomendado', 'barras', '931-inicio', '974-curadoria'
  ]],
  ['estante', [
    'capas-quadradas', 'expansao', 'lancamentos', 'sort-356', '10210-creditos', '1030-desempenho', '704-ficha',
    '705-capas', '706-capas', 'cliques-imagens', 'abandono'
  ]],
  ['jogos', ['platina-sync', '835-horarios', '920-jogos', 'abandono']],
  ['diario', ['diario-editor', '1032-eventos']],
  ['interface', [...browser, '10210-creditos']]
])

function main(args) {
  const list = !args.length || args.includes('--listar')
  const noUI = args.includes('--sem-interface')
  const names = args.filter(v => v !== '--listar' && v !== '--sem-interface' && v !== '--todos')
  const unknown = names.filter(v => !groups.has(v))
  if (unknown.length || (!names.length && !list && !args.includes('--todos'))) {
    console.error('Informe um grupo válido ou --todos. Consulte --listar.', ...unknown)
    return 2
  }
  const chosen = names.length && !args.includes('--todos') ? names : [...groups.keys()]
  if (list) {
    for (const name of chosen) console.log(name + ' — ' + groups.get(name).join(', '))
    return 0
  }
  const selected = [...new Set(chosen.flatMap(name => groups.get(name)))]
  const tests = selected.filter(t => !noUI || !browser.has(t))
  if (!tests.length) {
    console.error('Nenhum teste selecionado. Remova --sem-interface.')
    return 2
  }
  const env = { ...process.env }
  if (tests.some(t => browser.has(t))) {
    const chrome = env.CHROMIUM_PATH || env.CHROME
    if (chrome) env.CHROME = path.resolve(chrome)
    if (chrome && !existsSync(env.CHROME)) {
      console.error('O caminho do Chromium não existe. Confira CHROMIUM_PATH ou CHROME.')
      return 2
    }
    for (const dep of ['playwright', 'lucide']) {
      try { require.resolve(dep) } catch {
        console.error('Dependência de interface ausente — ' + dep + '. Consulte tools/README.md.')
        return 2
      }
    }
  }

  const failed = []
  for (const name of tests) {
    const file = path.join(__dirname, 'testar-' + name + '.cjs')
    const local = !fromRoot.has(name)
    const run = spawnSync(process.execPath, local ? [file, 'main.js', 'phantasmagoria.css'] : [file], {
      cwd: local ? core : root, env, encoding: 'utf8', timeout: 120000, maxBuffer: 4 * 1024 * 1024
    })
    if (run.status === 0 && !run.error) continue
    failed.push(name)
    const detail = run.error?.message || run.stderr || run.stdout || run.signal || String(run.status)
    console.error('Falha em ' + name + ' — ' + detail.trim().slice(0, 420))
  }
  console.log((tests.length - failed.length) + '/' + tests.length + ' passaram.' +
    (noUI ? ' Fora da execução por --sem-interface — ' + (selected.length - tests.length) + '.' : ''))
  return failed.length ? 1 : 0
}
process.exitCode = main(process.argv.slice(2))
