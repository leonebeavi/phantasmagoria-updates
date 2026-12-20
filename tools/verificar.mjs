// Na raiz do repositório: node tools/verificar.mjs [--completo]
// Somente leitura. Não executa o código dos pacotes nem depende de um cofre.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { strict as assert } from 'node:assert';

const id = 'phantasmagoria-core';
const versao = v => typeof v === 'string' && /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(v);
const numero = v => v.split('.').reduce((n, x) => n * 100000 + Number(x), 0);
const hash = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);

function verificarPacote(bytes, de, { to, sha256 }, arquivo) {
  assert(createHash('sha256').update(bytes).digest('hex') === sha256, `SHA-256 divergente em ${arquivo}`);
  const texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  assert(texto.length <= 900000, `Pacote grande demais em ${arquivo}`);
  const p = JSON.parse(texto);
  assert(p.id === id && p.from === de && p.to === to, `Identidade divergente em ${arquivo}`);
  assert(Array.isArray(p.files), `Lista de alterações ausente em ${arquivo}`);
  const arquivos = new Map();
  for (const f of p.files) {
    assert(['core', 'manifest', 'style'].includes(f.key) && !arquivos.has(f.key),
      `Destino inválido ou repetido em ${arquivo}`);
    assert(hash(f.before) && hash(f.after), `Hashes internos inválidos em ${arquivo}`);
    assert(Array.isArray(f.edits) && f.edits.length > 0 && f.edits.every(par =>
      Array.isArray(par) && par.length === 2 && par[0] && par.every(t => typeof t === 'string')),
      `Edição inválida em ${arquivo} (${f.key})`);
    arquivos.set(f.key, f);
  }
  assert(arquivos.has('core') && arquivos.has('manifest'), `Pacote incompleto em ${arquivo}`);
  if (to === '2.0.0') {
    assert(arquivos.get('manifest').edits.some(([a, b]) => a.includes(de) && b.includes(to)),
      'A edição do manifesto não identifica a migração para 2.0.0');
    assert(arquivos.get('core').edits.some(([, b]) => /\bVERSION140\s*=\s*['"]2\.0\.0['"]/.test(b)),
      'Versão do núcleo ausente na migração para 2.0.0');
  }
  return arquivos;
}

function verificar() {
  const raw = readFileSync('version.json', 'utf8');
  assert(raw.length <= 120000, 'version.json excede o limite do instalador');
  const { id: nome, version, updates } = JSON.parse(raw);
  assert(nome === id && versao(version) && updates && typeof updates === 'object' && !Array.isArray(updates),
    'Formato inválido em version.json');
  assert(updates['1.7.35']?.to === '2.0.0', 'Falta a transição de 1.7.35 para 2.0.0');
  const pacotes = new Map();
  let ausentes = 0;
  // Cada origem avança e desemboca em uma versão conhecida. Caminhos podem convergir.
  for (const [de, elo] of Object.entries(updates)) {
    assert(versao(de) && versao(elo?.to) && hash(elo.sha256), `Entrada inválida em ${de}`);
    assert(numero(de) < numero(elo.to) && numero(elo.to) <= numero(version) &&
      (elo.to === version || Object.hasOwn(updates, elo.to)), `Cadeia interrompida em ${de} → ${elo.to}`);
    const arquivo = `updates/${de}-${elo.to}.json`;
    let bytes;
    try { bytes = readFileSync(arquivo); }
    catch (erro) {
      if (erro.code !== 'ENOENT' || elo.to === version || elo.to === '2.0.0' || process.argv.includes('--completo')) throw erro;
      ausentes++;
      continue;
    }
    pacotes.set(de, verificarPacote(bytes, de, elo, arquivo));
  }
  for (const [de, arquivos] of pacotes) {
    const proximo = pacotes.get(updates[de].to);
    for (const [chave, f] of arquivos) {
      if (proximo?.has(chave)) assert(f.after === proximo.get(chave).before,
        `Hashes internos incompatíveis entre ${de} e ${updates[de].to} (${chave})`);
    }
  }
  if (ausentes) console.warn(`Histórico parcial. ${ausentes} pacotes anteriores ausentes. Use --completo para exigi-los.`);
  console.log(`Versão ${version} · ${Object.keys(updates).length} transições válidas · SHA-256 e estrutura conferidos em ${pacotes.size} ${pacotes.size === 1 ? 'pacote' : 'pacotes'}.`);
}

try { verificar(); }
catch (erro) { console.error('Falha na verificação. ' + erro.message); process.exitCode = 1; }
