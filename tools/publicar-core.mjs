import { fileURLToPath } from 'node:url';
import { modulos, separar } from './lib/modulos.mjs';
// Prepara uma publicação local. Não envia arquivos ao GitHub.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { arquivos, conferirIndice, conferirNucleo, verificarPacote, integridade, aplicar,
  versao, numero, pacote, id, sha, json } from './lib/versao.mjs';

const ler = p => readFileSync(p,'utf8');
const git = args => execFileSync('git',args,{encoding:'utf8',maxBuffer:16000000});
const anterior = p => git(['show','HEAD:'+p]);
const fontes = lerTexto => Object.fromEntries(Object.entries(arquivos).map(([k,n])=>[k,lerTexto('core/'+n)]));

// Converte os blocos do diff em substituições literais únicas, como exige o instalador.
// De baixo para cima, os offsets antes de cada bloco continuam válidos.
function diferencas(a,b,dir) {
  const origem=join(dir,'antes'), destino=join(dir,'depois');
  writeFileSync(origem,a); writeFileSync(destino,b);
  let diff;
  try { git(['diff','--no-index','--no-ext-diff','--no-color','--text','-U0','--',origem,destino]); }
  catch(e) { if(e.status!==1)throw e; diff=e.stdout; }
  assert(diff,'Não foi possível determinar as alterações');
  const linhas=s=>s.match(/[^\n]*\n|[^\n]+$/g)||[];
  const x=linhas(a),y=linhas(b), offsets=[0];
  for(const linha of x)offsets.push(offsets.at(-1)+linha.length);
  const edits=[];
  let s=a;
  for(const [,i,n='1',j,m='1'] of [...diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].reverse()){
    const p=+i-(+n?1:0), q=+j-(+m?1:0);
    let l=offsets[p], r=offsets[p+Number(n)], novo=y.slice(q,q+Number(m)).join('');
    const antes=s.slice(l,r);
    let ini=0,fim=0;
    while(ini<antes.length && antes[ini]===novo[ini])ini++;
    while(fim<Math.min(antes.length,novo.length)-ini && antes.at(-1-fim)===novo.at(-1-fim))fim++;
    l+=ini; r-=fim; novo=novo.slice(ini,novo.length-fim);
    let margem=48;
    for(;;){
      let esq=Math.max(0,l-margem),dir=Math.min(s.length,r+margem);
      if(esq>0&&/[\uDC00-\uDFFF]/.test(s[esq]))esq--;
      if(dir<s.length&&/[\uDC00-\uDFFF]/.test(s[dir]))dir++;
      const busca=s.slice(esq,dir);
      if(busca && s.indexOf(busca)===s.lastIndexOf(busca)){
        edits.push([busca,s.slice(esq,l)+novo+s.slice(r,dir)]);
        break;
      }
      assert(margem<s.length,'Trecho sem contexto único');
      margem*=2;
    }
    s=s.slice(0,l)+novo+s.slice(r);
  }
  assert(s===b,'Diferenças não reproduzem o arquivo de destino');
  return edits;
}

function gerar(to,dir) {
  assert(versao(to) && process.argv.length===3,'Use node tools/publicar-core.mjs X.Y.Z na raiz do projeto');
  const raw=ler('version.json'), indice=conferirIndice(raw), from=indice.version;
  assert(raw===anterior('version.json'),'version.json mudou. Confira a revisão de origem antes de gerar.');
  assert(numero(to)>numero(from),'A versão nova precisa ser maior que '+from);
  const nome=pacote(from,to);
  assert(!existsSync(nome),'O pacote já existe');
  const base=fontes(anterior), nova=fontes(ler);
  conferirNucleo(base,from,JSON.parse(anterior('core/integridade.json')));
  assert(ler('core/integridade.json')===anterior('core/integridade.json'),'O recibo é gerado automaticamente');
  assert(nova.core.includes("const VERSION140='"+from+"'") && JSON.parse(nova.manifest).version===from,
    'Deixe a versão de origem em main.js e manifest.json. O comando fará a troca.');
  const {paths, partes} = modulos(ler);
  let alinhadas = partes;
  if (partes.join('\n') !== nova.core) {
    assert(ler('src/manifest.json') === anterior('src/manifest.json') &&
      partes.join('\n') === base.core && paths.every((p,i)=>anterior(p)===partes[i]),
      'Divergência entre src/ e core/main.js. Revise os dois lados antes de publicar.');
    alinhadas = separar(nova.core, partes);
  }
  const finais = alinhadas.map(s=>s.replace("const VERSION140='"+from+"'","const VERSION140='"+to+"'"));
  nova.core=nova.core.replace("const VERSION140='"+from+"'","const VERSION140='"+to+"'");
  assert(finais.join('\n') === nova.core, 'Versão divergente nos módulos');
  nova.manifest=nova.manifest.replace(/("version"\s*:\s*")[^"]+"/,'$1'+to+'"');
  const recibo=integridade(nova,to);
  conferirNucleo(nova,to,recibo);
  const files=[];
  for(const key of Object.keys(arquivos)){
    const antes=base[key], depois=nova[key];
    if(antes===depois)continue;
    const f={key,before:sha(antes),after:sha(depois),edits:diferencas(antes,depois,dir)};
    assert(aplicar(antes,f)===depois,'Falhou a simulação em '+key);
    files.push(f);
  }
  const bytes=JSON.stringify({id,from,to,files})+'\n';
  assert(Buffer.byteLength(bytes)<=900000,'Pacote excede 900 KB. Separe as mudanças.');
  const elo={to,sha256:sha(bytes)};
  verificarPacote(Buffer.from(bytes),from,elo,nome);
  indice.version=to; indice.updates[from]=elo;
  const saida=json(indice);
  conferirIndice(saida);
  mkdirSync('updates',{recursive:true});
  writeFileSync(nome,bytes,{flag:'wx'});
  writeFileSync('core/main.js',nova.core);
  paths.forEach((p,i)=>{
    if(finais[i] !== partes[i]) {
      writeFileSync(p,finais[i]);
      console.log('Incluir no commit: '+p);
    }
  });
  writeFileSync('core/manifest.json',nova.manifest);
  writeFileSync('core/integridade.json',json(recibo));
  writeFileSync('version.json',saida);
  execFileSync(process.execPath,[fileURLToPath(new URL('./verificar.mjs',import.meta.url))],{stdio:'inherit'});
  console.log(nome+' preparado e testado localmente. Confira o diff e os testes antes do commit.');
}
const dir=mkdtempSync(join(tmpdir(),'ph-publicar-'));
try { gerar(process.argv[2],dir); }
catch(e) { console.error('Publicação interrompida. '+e.message); process.exitCode=1; }
finally { rmSync(dir,{recursive:true,force:true}); }
