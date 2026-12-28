'use strict'
// node tools/testar-831-imagens.cjs main.js [phantasmagoria.css]
// Somente dados sintéticos. Sem rede, token ou imagens reais.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const base=fs.readFileSync(path.join(__dirname,'testar-800-interface.cjs'),'utf8')
const css=process.argv[3]?fs.readFileSync(process.argv[3],'utf8'):''
const source=fs.readFileSync(process.argv[2],'utf8')
const {harness,launch,style,icons}=new Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,launch,style,icons}')(source,require)
const fixture=String.raw`
window.init830=async()=>{
 const v=fixtureVault,files=new Map(),disk=new Map(),entries=new Map()
 const img=document.createElement('canvas');img.width=1280;img.height=1800
 const g=img.getContext('2d')
 g.fillStyle='white';g.fillRect(0,0,1280,1800);g.fillStyle='black';g.font='bold 64px serif'
 for(let i=1;i<22;i++)g.fillText('Acervo de teste '+i,80,80*i)
 const blob=await pack830(img,'image/jpeg',.99),raw=await blob.arrayBuffer()
 const path='Anexos/Capas/A.jpg',copy='Anexos/Retratos/B.jpg'
 const insert=(p,b)=>{files.set(p,b);entries.set(p,{path:p,name:p.split('/').pop(),stat:{size:b.byteLength}})}
 insert(path,raw);insert(copy,raw);insert('Anexos/Originais/C.jpg.jpg',raw)
 Object.assign(v,{configDir:'.obsidian',getFiles:()=>Array.from(entries.values()),getAbstractFileByPath:p=>entries.get(p),readBinary:async f=>files.get(f.path),modifyBinary:async(f,b)=>{files.set(f.path,b);f.stat.size=b.byteLength}})
 const ad=v.adapter={exists:async p=>disk.has(p),mkdir:async p=>disk.set(p,null),list:async p=>({files:[...disk.keys()].filter(x=>x.startsWith(p+'/'))}),writeBinary:async(p,b)=>disk.set(p,b),readBinary:async p=>disk.get(p),remove:async p=>disk.delete(p),stat:async p=>({size:disk.get(p)?.byteLength||0})}
 disk.set('.obsidian/phantasmagoria-backup-123.json',raw)
 storageCore830.set(v,d)
 const verify=(test,label)=>{if(!test)throw Error(label)}
 disk.set(log150(d),JSON.stringify({files:[{path}]}))
 ad.read=async p=>disk.get(p)
 verify((await protected830(d)).has(path),'lote protegido')
 disk.delete(log150(d))
 const loss=await localWebp831(g,256,256,90,true)
 verify(loss.size>0&&await fidelity830(g,loss,256,256,true,false),'WebP local sem perdas')
 const note='Obras/Exemplo.md',value='[['+path+']]'
 const md=writeDoc({type:'work',title:'Exemplo',format:'Livro',cover:value},'CONTEÚDO PRIVADO')
 insert(note,md);v.read=async f=>files.get(f.path)
 v.process=async(f,fn)=>{let next=fn(files.get(f.path));files.set(f.path,next);f.stat.size=next.length}
 v.createBinary=async(p,b)=>{if(files.has(p))throw Error('colisão');insert(p,b);return entries.get(p)}
 v.delete=async f=>{files.delete(f.path);entries.delete(f.path)}
 ad.write=async(p,s)=>disk.set(p,s)
 const job=job830(d)
 await audit830(d,job,()=>{})
 const migrated=job.rows.find(x=>x.path===path)
 verify(migrated?.format==='webp'&&job.orphans.length===1&&!job.orphans.includes(path),'vínculos reais')
 await change830(d,[migrated],job,()=>{})
 verify(!files.has(path)&&files.has(web831(path))&&files.get(note)===md.replace(path,web831(path)),'migração')
 verify(await recover830(d,await saved830(d),true,()=>{})===0,'desfazer WebP')
 verify(!files.has(web831(path))&&files.get(note)===md&&files.get(path)===raw,'restaurar vínculos e imagem')
 const extra='Diário/Exemplo.md'
 insert(extra,'![[A.jpg]]')
 const shared=await index831(d)
 verify(shared.unsafe.has(path),'vínculo fora da ficha')
 await v.delete(entries.get(extra));await v.delete(entries.get(note))
 const j=job830(d)
 j.pause=true;await audit830(d,j,()=>{});verify(!j.complete,'pausa')
 j.pause=false;await audit830(d,j,()=>{})
 verify(j.rows.length===2&&j.dupes.length===1,'análise')
 j.rows.sort((a,b)=>Number(a.portrait)-Number(b.portrait));verify(j.rows[0].height===1600&&j.rows[1].height===1000,'resolução')
 const item=j.rows[0],withRow=()=>change830(d,[item],j,()=>{})
 const fail=async fn=>{try{await fn()}catch{return}throw Error('gravação indevida')}
 const write=ad.writeBinary
 ad.writeBinary=async()=>{throw Error('Sem espaço')}
 await fail(withRow);verify(files.get(path)===raw,'sem espaço');ad.writeBinary=write
 files.set(path,raw.slice(0,4));await fail(withRow);files.set(path,raw)
 const modify=v.modifyBinary
 v.modifyBinary=async(f,b)=>{v.modifyBinary=modify;await modify(f,b.slice(0,100));throw Error('Interrompida')}
 await fail(withRow)
 verify(await sum830(files.get(path))===item.before,'gravação parcial')
 await recover830(d,await saved830(d),true,()=>{})
 await withRow()
 const copies=await saved830(d)
 verify(copies.length===1&&files.get(path).byteLength<raw.byteLength,'redução')
 const compressed=files.get(path)
 files.set(path,raw.slice(0,1))
 verify(await recover830(d,copies,true,()=>{})===1,'arquivo alterado')
 files.set(path,compressed)
 await recover830(d,copies,true,()=>{})
 verify(await sum830(files.get(path))===item.before,'restauração')
 d.settings.autoImages830=false;verify(await auto830(v,blob,false)===blob,'desativar')
 d.settings.autoImages830=true
 const opt=await auto830(v,blob,false)
 verify(opt.size<blob.size&&await auto830(v,opt,false)===opt,'automática')
 verify(await auto830(v,new Blob([new Uint8Array(80000)],{type:'image/jpeg'}),false) instanceof Blob,'inválida')
 verify(files.get('Anexos/Originais/C.jpg.jpg')===raw,'original')
 v.createFolder=async dir=>disk.set(dir,null)
 v.rename=async(f,to)=>{let a=files.get(f.path);files.delete(f.path);entries.delete(f.path);f.path=to;entries.set(to,f);files.set(to,a)}
 v.trash=async f=>v.delete(f)
 fixture.archived=()=>Array.from(files.keys()).filter(k=>k.startsWith(quarantine831)).length
 fixture.check830=async()=>[files.get(path).byteLength,raw.byteLength,(await saved830(d)).length,disk.has('.obsidian/phantasmagoria-backup-123.json')]
 storage830(d)
}
`
const program=harness+'\nobs.parseYaml=JSON.parse;obs.stringifyYaml=JSON.stringify;\n;(()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)\n})();\n'+launch.replace('window.fixture.redraw()',fixture)+'\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']})
 try{
 for(const width of [1210,390]){
  const touch=width!==1024
  const p=await browser.newPage({...touch?devices['iPad (gen 7)']:{},hasTouch:touch,isMobile:touch,viewport:{width,height:834},deviceScaleFactor:1})
  const errors=[]
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  await p.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{--text-muted:#a6a29f;--text-normal:#eee;--background-primary:#171617;--background-modifier-border:#424142;--font-interface:system-ui;--text-accent:#bb92fa;background:#171617;color:#eee;font:14px system-ui;margin:0;padding:12px}*{box-sizing:border-box}button,input,select,textarea{color:inherit;border:1px solid #424142;background:transparent;border-radius:6px;min-height:26px;font:12px system-ui}button:disabled{opacity:.6}main{container-type:inline-size}.modal{position:fixed;inset:0;max-height:94vh;width:min(560px,95vw);height:fit-content;overflow:auto;margin:auto;z-index:99;padding:16px;background:var(--background-primary);box-shadow:0 6px 26px #000b,0 0 0 100vmax #0008;border:1px solid var(--background-modifier-border);border-radius:24px}.modal-title{font-size:14px;font-weight:550;margin-bottom:12px}</style><main class="ph-home p140"></main>')
  if(css)await p.addStyleTag({content:css})
  if(width===1210)await p.addStyleTag({content:'body{max-width:664px;margin:auto;background:#100f0f;--background-primary:#100f0f;--text-muted:#928f8b;--text-normal:#cecdc3;--background-modifier-border:#292828}'})
  await p.evaluate(({program,icons,touch})=>new Function('icons','touch',program)(icons,touch),{program,icons,touch})
  await p.evaluate(()=>window.init830())
  if(process.env.PH_SHOTS)await p.screenshot({path:process.env.PH_SHOTS+'/storage'+width+'.png'})
  const tap=name=>p.getByRole('button',{name,exact:true}).last().tap()
  await tap('Revisar Vínculos')
  await tap('Selecionar Tudo');await tap('Mover para Quarentena');await tap('Confirmar')
  await p.waitForFunction(()=>fixture.archived()===2)
  await tap('Quarentena · 2')
  await tap('Selecionar Tudo');await tap('Restaurar');await tap('Confirmar')
  await p.waitForFunction(()=>fixture.archived()===0)
  await tap('Analisar Imagens')
  await p.getByText('Revisar capas',{exact:true}).tap()
  await tap('Comparar')
  await tap('Ver resultado');await tap('Ampliar')
  await p.evaluate(()=>{fixture.opened.at(-1).close();fixture.opened.at(-1).close()})
  assert(await p.locator('.storage830').evaluate(x=>x.scrollWidth<=x.clientWidth+1))
  await tap('Otimizar Seleção');await tap('Confirmar')
  await tap('Liberar Espaço');await tap('Confirmar')
  await p.getByText(/Cópias liberadas/).waitFor()
  const [now,was,n,backup]=await p.evaluate(()=>fixture.check830())
  assert(now<was&&n===0&&backup);assert.deepEqual(errors,[])
  console.log(width,'· tamanho, integridade, pausa, cópias, falta de espaço, zoom, toque e liberação OK')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
