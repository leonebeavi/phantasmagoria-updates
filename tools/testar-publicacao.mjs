// Gera duas versões fictícias em um diretório isolado. Nunca opera no índice do projeto.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aplicar, id, integridade, json, sha, pacote } from './lib/versao.mjs';

const dir=mkdtempSync(join(tmpdir(),'ph-teste-'));
const escrever=(p,s)=>writeFileSync(join(dir,p),s);
const ler=p=>readFileSync(join(dir,p),'utf8');
const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith('GIT_')));
const run=(cmd,...args)=>execFileSync(cmd,args,{cwd:dir,env,stdio:'pipe'});
const node=(s,...args)=>run(process.execPath,fileURLToPath(new URL(s,import.meta.url)),...args);
const git=(...args)=>run('git',...args);
const commit=()=>{
  git('add','.');
  git('-c','user.name=Test','-c','user.email=test@example.invalid','-c','commit.gpgSign=false','commit','-qm','Base');
};
try {
  git('init','-q');
  mkdirSync(join(dir,'core'));
  mkdirSync(join(dir,'updates'));
  const de='1.7.35', v='2.0.0', nova='2.0.1';
  const src={core:"const VERSION140='1.7.35'\n",manifest:json({id,version:de}),style:'a{}\n'};
  const base={core:src.core.replace(de,v),manifest:json({id,version:v}),style:src.style};
  const inicial=json({id,from:de,to:v,files:['core','manifest'].map(key=>({
    key,before:sha(src[key]),after:sha(base[key]),edits:[[src[key],base[key]]]
  }))});
  escrever(pacote(de,v),inicial);
  escrever('version.json',json({id,version:v,updates:{[de]:{to:v,sha256:sha(inicial)}}}));
  escrever('core/integridade.json',json(integridade(base,v)));
  escrever('core/manifest.json',base.manifest);
  escrever('core/main.js',base.core);
  escrever('core/phantasmagoria.css',base.style);
  mkdirSync(join(dir,'src'));
  escrever('src/manifest.json',json({target:'core/main.js',modules:[{file:'versao.js'}]}));
  escrever('src/versao.js',base.core);
  commit();
  node('verificar.mjs','--completo');
  const gerar=()=>node('publicar-core.mjs',nova);
  assert.throws(()=>node('publicar-core.mjs',v));
  escrever('core/main.js',base.core+'if(');
  assert.throws(gerar);
  assert(!existsSync(join(dir,pacote(v,nova))));
  escrever('core/main.js',base.core+'// atualização 🌙\n');
  escrever('core/phantasmagoria.css','b{}\na{}\n');
  escrever('src/versao.js',base.core+'// edição paralela');
  assert.throws(gerar);
  assert.throws(()=>node('verificar.mjs'));
  assert(!existsSync(join(dir,pacote(v,nova))));
  escrever('src/versao.js',base.core);
  gerar();
  assert.equal(ler('src/versao.js'),ler('core/main.js'));
  node('build-core.mjs','--check');
  for (const f of JSON.parse(ler(pacote(v,nova))).files) {
    const nome={core:'main.js',style:'phantasmagoria.css',manifest:'manifest.json'}[f.key];
    assert.equal(aplicar(base[f.key],f),ler('core/'+nome));
  }
  node('verificar.mjs','--completo');
  assert.throws(gerar);
  escrever('updates/extra.json','{}');
  assert.throws(()=>node('verificar.mjs','--completo'));
  rmSync(join(dir,pacote(de,v)));
  node('verificar.mjs');
  assert.throws(()=>node('verificar.mjs','--completo'));
  escrever('core/main.js',ler('core/main.js')+'\n');
  assert.throws(()=>node('verificar.mjs'));
  console.log('Publicação sintética, pacote diferencial, versão, adulteração e histórico parcial passaram.');
} finally { rmSync(dir,{recursive:true,force:true}); }
