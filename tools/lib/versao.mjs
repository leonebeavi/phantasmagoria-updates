// Regras comuns ao verificador e à geração de pacotes. Sem acesso à rede ou execução do núcleo.
import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';

export const arquivos = { core: 'main.js', manifest: 'manifest.json', style: 'phantasmagoria.css' };
export const id = 'phantasmagoria-core';
export const versao = v => typeof v === 'string' && /^(?:0|[1-9]\d{0,4})(?:\.(?:0|[1-9]\d{0,4})){2}$/.test(v);
export const numero = v => v.split('.').reduce((n, x) => n * 100000 + Number(x), 0);
export const hash = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
export const sha = s => createHash('sha256').update(s).digest('hex');
export const pacote = (de, para) => 'updates/' + de + '-' + para + '.json';
export const json = x => JSON.stringify(x, null, 2) + '\n';

export function conferirIndice(raw) {
  assert(raw.length <= 120000, 'version.json excede o limite do instalador');
  const indice = JSON.parse(raw), { version, updates } = indice;
  assert(indice.id === id && versao(version) && updates && typeof updates === 'object' && !Array.isArray(updates),
    'Formato inválido em version.json');
  assert(updates['1.7.35']?.to === '2.0.0', 'Falta a transição de 1.7.35 para 2.0.0');
  for (const [de, elo] of Object.entries(updates)) {
    assert(versao(de) && versao(elo?.to) && hash(elo.sha256), 'Entrada inválida em ' + de);
    assert(numero(de) < numero(elo.to) && numero(elo.to) <= numero(version) &&
      (elo.to === version || Object.hasOwn(updates, elo.to)), 'Cadeia interrompida em ' + de);
  }
  return indice;
}

export function integridade(fontes, version) {
  return { version, sha256: Object.fromEntries(Object.entries(arquivos).map(([k,n]) => [n,sha(fontes[k])])) };
}

export function conferirNucleo(fontes, version, recibo) {
  for (const k of Object.keys(arquivos)) {
    assert(fontes[k]?.length && fontes[k].length <= 4000000, 'Tamanho inválido em ' + arquivos[k]);
  }
  const m = JSON.parse(fontes.manifest);
  assert(m.id === id && m.version === version, 'Versão ou identidade divergente em core/manifest.json');
  assert(fontes.core.includes("const VERSION140='" + version + "'"), 'Versão divergente em core/main.js');
  new Script(fontes.core, { filename: 'core/main.js' });
  assert.deepEqual(recibo, integridade(fontes, version), 'Núcleo divergente de core/integridade.json');
}

export function aplicar(antes, f) {
  assert.equal(sha(antes), f.before, 'Origem divergente em ' + f.key);
  let atual = antes;
  for (const [a,b] of f.edits) {
    const i = atual.indexOf(a);
    assert(a && i >= 0 && i === atual.lastIndexOf(a), 'Trecho ausente ou ambíguo em ' + f.key);
    atual = atual.slice(0,i) + b + atual.slice(i + a.length);
    assert(atual.length <= 4000000, 'Excede o limite do instalador em ' + f.key);
  }
  assert(atual && sha(atual) === f.after, 'Resultado incorreto em ' + f.key);
  return atual;
}
export function verificarPacote(bytes, de, { to, sha256 }, arquivo) {
  assert(sha(bytes) === sha256, `SHA-256 divergente em ${arquivo}`);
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
