// Verificação normal limitada à versão atual. --completo audita o arquivo histórico local.
import { readFileSync, readdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { arquivos, pacote, conferirIndice, conferirNucleo, verificarPacote, sha, numero } from './lib/versao.mjs';

import { modulos } from './lib/modulos.mjs';

function verificar() {
  const ler = p => readFileSync(p,'utf8');
  assert(modulos(ler).partes.join('\n') === ler('core/main.js'), 'Divergência entre src/ e core/main.js');
  const completo = process.argv.includes('--completo');
  assert(process.argv.slice(2).every(x=>x==='--completo'), 'Use node tools/verificar.mjs [--completo]');
  const {version, updates} = conferirIndice(readFileSync('version.json','utf8'));
  const fontes = Object.fromEntries(Object.entries(arquivos).map(([k,n])=>[k,readFileSync('core/'+n,'utf8')]));
  conferirNucleo(fontes, version, JSON.parse(readFileSync('core/integridade.json','utf8')));
  const pacotes = new Map(), previstos = new Set();
  for (const [de, elo] of Object.entries(updates)) {
    const arquivo = pacote(de,elo.to);
    previstos.add(arquivo);
    if (!completo && elo.to !== version) continue;
    const lista = verificarPacote(readFileSync(arquivo), de, elo, arquivo);
    for (const [k,f] of lista) {
      if (elo.to === version) assert.equal(f.after,sha(fontes[k]),'Destino divergente em '+arquivo+' · '+k);
    }
    pacotes.set(de,lista);
  }
  assert(pacotes.size,'Nenhuma transição para a versão publicada');
  if (completo) {
    for (const n of readdirSync('updates')) {
      if (n.endsWith('.json')) assert(previstos.has('updates/'+n),'Pacote fora do índice em updates/'+n);
    }
    // Ordenação reversa permite verificar também folhas de estilo omitidas em etapas intermediárias.
    const anterior = new Map([[version, Object.fromEntries(Object.keys(arquivos).map(k=>[k,sha(fontes[k])]))]]);
    const ordem = [...pacotes.keys()].sort((a,b)=>numero(b)-numero(a));
    for (const de of ordem) {
      const proxima = updates[de].to;
      const valores = {...anterior.get(proxima)};
      for (const [k,f] of pacotes.get(de)) {
        assert.equal(f.after,valores[k],'Hashes incompatíveis em '+de+' → '+proxima+' · '+k);
        valores[k]=f.before;
      }
      anterior.set(de,valores);
    }
  }
  console.log('Núcleo '+version+' · '+previstos.size+' rotas no índice · '+pacotes.size+' pacote(s) verificado(s).');
}
try { verificar(); }
catch (erro) { console.error('Falha na verificação. ' + erro.message); process.exitCode = 1; }
