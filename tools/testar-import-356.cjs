'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const path=require('node:path'),official=path.join(__dirname,'validar-importacao.cjs')
const src=fs.readFileSync(process.argv[2]||'main.356.js','utf8'),validate=require(process.argv[3]?path.resolve(process.argv[3]):fs.existsSync(official)?official:'./validar.352.cjs')
const stub={Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}
const ctx=vm.createContext({require:n=>n==='obsidian'?stub:require(n),module:{exports:{}},console,TextEncoder,TextDecoder,URL,Blob,Date,setTimeout,clearTimeout,queueMicrotask,Buffer,performance,structuredClone,crypto:require('crypto').webcrypto,assert,validate})
vm.runInContext(src,ctx)
;(async()=>{await vm.runInContext(`(async()=>{
 const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
 const g={f:{path:'Coleções/X.md',basename:'X'},m:{type:'collection',title:'X',format:'Mangá',creator:'CLAMP',tags:['tema/gotico','tema/terror','pessoal']}}
 const works=Array.from({length:18},(_,i)=>({f:{path:'Obras/X Vol. '+(i+1)+'.md',basename:'X Vol. '+(i+1)},m:{type:'work',title:'X Vol. '+(i+1),format:'Mangá',creator:'CLAMP',collection:g.f.path,volume:String(i+1),issn:'1679-8929',isbnUnavailable:true,tags:['tema/comedia','pessoal'],total:i===0?300:180,status:states[1],owned:true,position:180,rating:4,date:'2025-03-02'}}))
 const all=[g,...works],before=JSON.stringify(all)
 assert.equal(issn330('16798929'),'1679-8929');assert.equal(issn330('1679-8928'),'');assert.equal(issn330('0000-0000'),'');assert.equal(issn330('2434-561X'),'2434-561X')
 assert.equal(isbnBR('9771679892000'),'');assert.equal(isbnBR('9788583621171'),'9788583621171')
 assert.equal(collectionThemeMode330(g.m,works),'shared')
 const ids=new Map()
 for(const w of works)eq(fieldWarnings200(w.m,ids,w.m.title),[])
 applyThemes330(all); eq(JSON.stringify(all),before)
 eq(manualThemes30(works[0].m),['Gótico','Terror']);eq(themeTags30(works[0].m),['Gótico','Terror','Longo']);eq(themeTags30(works[1].m),['Gótico','Terror','Curto'])
 assert.equal(matchThemes30(works[0].m,'#terror'),true);assert.equal(matchThemes30(works[0].m,'#comédia'),false)
 syncThemes30(g.m,['Grotesco','Terror']);applyThemes330(all);eq(manualThemes30(works[17].m),['Grotesco','Terror'])
 g.m.themeMode='individual';applyThemes330(all);eq(manualThemes30(works[0].m),['Comédia'])
 g.m.themeMode='shared';applyThemes330(all);const detached={...works[0].m};changeLink22(detached,g.f.path,null);preserveThemes330(detached,works[0].m);delete detached[inherited330];eq(manualThemes30(detached),['Grotesco','Terror']);assert(detached.tags.includes('pessoal'));assert.equal(detached.rating,4);assert.equal(detached.position,180)
 assert.equal(collectionThemeMode330({format:'Livro',title:'Saga'},works),'individual')
 assert.equal(collectionThemeMode330({format:'Jogo',title:'Saga',themeMode:'shared'},works),'shared')
 assert.equal(collectionThemeMode330({format:'Mangá',title:'Trilogia'},[{m:{title:'Obra A'}},{m:{title:'Obra B'}}]),'individual')
 assert.equal(collectionThemeMode330({format:'Quadrinho',title:'Antologia Teste'},works),'individual')
 const profile=tasteProfile31(works,[g],{today:'2026-12-23'});assert.equal(profile.profile().baseline.n,1)
 const a={id:'a',title:'CLAMP',country:'Japão',summary:'Coletivo de autoras de mangás.',source:'https://example.org/a',portraitUnavailable:true,organization:true}
 const c={id:'x',title:'X',format:'Mangá',owner:'me',authors:['a'],summary:'Narrativa serializada de fantasia e drama.',source:'https://example.org/x',themeMode:'shared',collectionMode:'serial',themes:['Gótico','Terror']}
 const ws=works.map((w,i)=>({title:w.m.title,format:'Mangá',owner:'me',authors:['a'],summary:'Narrativa serializada de fantasia e drama.',source:'https://example.org/x',publisher:'Editora Teste',release:'2003',language:'pt',coverQuality:'limited',stock:'owned',collection:'x',volume:i+1,total:180,issn:'1679-8929',isbnUnavailable:true}))
 const packet={schema:'phantasmagoria/1',authors:[a],collections:[c],works:ws},raw=JSON.stringify(packet)
 assert.equal(validPack260(raw).works.length,18);assert.equal(validate(raw).works.length,18)
 for(const mutate of [p=>p.works[0].issn='1679-8928',p=>p.works[0].isbn='9771679892000',p=>p.works[0].isbn='9788583621171',p=>p.collections[0].themeMode='other',p=>p.collections[0].collectionMode='other',p=>p.works[0].collectionMode='serial']){
  const invalid=JSON.parse(raw);mutate(invalid);assert.throws(()=>validPack260(JSON.stringify(invalid)));assert.throws(()=>validate(JSON.stringify(invalid)))
 }
 const pending=JSON.parse(raw);delete pending.works[0].isbnUnavailable;assert.equal(validate(JSON.stringify(pending)).works.length,18)
 const fixture={...works[0].m};delete fixture.isbnUnavailable;delete fixture.issn;delete fixture[inherited330]
 const docs=[{f:works[0].f,m:fixture},{f:g.f,m:g.m}],body='## Histórico\\n\\nHistórico de teste preservado.\\n'
 const disk=new Map(docs.map(({f,m})=>[f.path,writeDoc(m,body)]))
 const files=docs.map(({f})=>({...f,stat:{mtime:1,size:disk.get(f.path).length}}))
 const core={app:{vault:{configDir:'.obsidian',adapter:{exists:async()=>false},getMarkdownFiles:()=>files,getFiles:()=>files,cachedRead:async f=>disk.get(f.path),getAbstractFileByPath:path=>files.find(f=>f.path===path)},metadataCache:{getFirstLinkpathDest:()=>null}}}
 const f=files[0],old=disk.get(f.path),fix={id:fixId260(f.path,old,['isbn']),source:'https://example.org/x',set:{isbnUnavailable:true,issn:'1679-8929'}}
 const fixRaw=JSON.stringify({schema:'phantasmagoria/1',fixes:[fix]})
 assert.equal(validate(fixRaw).fixes.length,1);assert(fixMatches330(f.path,old,Object.keys(fix.set),fix))
 const plan=await plan260(core,fixRaw);assert.equal(plan.changes.length,1)
 const changed=splitDoc(plan.changes[0].after);eq(changed.body,splitDoc(old).body);assert.equal(changed.m.isbnUnavailable,true);assert.equal(changed.m.issn,'1679-8929');assert.equal(changed.m.position,fixture.position);assert.equal(changed.m.rating,fixture.rating);eq(changed.m.tags,splitDoc(old).m.tags)
 disk.set(f.path,plan.changes[0].after)
 const repeat=await plan260(core,fixRaw);assert.equal(repeat.changes.length,0)
 const rejected={...fix,id:fixId260(f.path,disk.get(f.path),['themes']),set:{themes:['Comédia']}};await assert.rejects(()=>plan260(core,JSON.stringify({schema:'phantasmagoria/1',fixes:[rejected]})),/Campo incompatível/)
 const emptyFiles=[],emptyDisk=new Map(),emptyCore={app:{vault:{configDir:'.obsidian',adapter:{exists:async()=>false},getMarkdownFiles:()=>emptyFiles,getFiles:()=>emptyFiles,cachedRead:async f=>emptyDisk.get(f.path),getAbstractFileByPath:path=>emptyFiles.find(f=>f.path===path)},metadataCache:{getFirstLinkpathDest:()=>null}}}
 const initial=await plan260(emptyCore,raw);assert.equal(initial.changes.length,20);for(const c of initial.changes){const m=splitDoc(c.after).m;if(['work','collection'].includes(m.type))assert(m.addedAt360>0,'new import creation timestamp')}
 for(const change of initial.changes){emptyDisk.set(change.path,change.after);emptyFiles.push({path:change.path,basename:change.path.split('/').pop().replace(/\\.md$/,''),stat:{mtime:1,size:change.after.length}})}
 const imported=emptyFiles.map(f=>({f,m:splitDoc(emptyDisk.get(f.path)).m}));applyThemes330(imported)
 assert.equal(imported.filter(x=>x.m.type==='work'&&x.m.isbnUnavailable&&x.m.issn==='1679-8929'&&manualThemes30(x.m).includes('Terror')).length,18)
 const duplicate=await plan260(emptyCore,raw);assert.equal(duplicate.changes.length,0)
 const cg=imported.find(x=>x.m.type==='collection').f,original=emptyDisk.get(cg.path);assert.equal(splitDoc(original).m.collectionMode,'serial')
 const reimport=JSON.parse(raw);reimport.collections[0].collectionMode='independent';assert.equal((await plan260(emptyCore,JSON.stringify(reimport))).changes.length,0)
 const correction={id:fixId260(cg.path,original,['collectionMode','$replace']),source:'https://example.org/x',replace:true,set:{collectionMode:'independent'}}
 const correctedRaw=JSON.stringify({schema:'phantasmagoria/1',fixes:[correction]});assert.equal(validate(correctedRaw).fixes.length,1)
 const corrected=await plan260(emptyCore,correctedRaw);assert.equal(corrected.changes.length,1);assert.equal(corrected.changes[0].path,cg.path)
 const newDoc=splitDoc(corrected.changes[0].after),oldDoc=splitDoc(original);assert.equal(newDoc.m.collectionMode,'independent');assert.equal(newDoc.m.addedAt360,oldDoc.m.addedAt360,'correction preserves timestamp');assert.equal(newDoc.m.themeMode,oldDoc.m.themeMode);eq(newDoc.m.tags,oldDoc.m.tags);eq(newDoc.body,oldDoc.body)
 console.log('PASS composition import, validator, reimport protection, targeted correction and metadata preservation')
 console.log('PASS ISSN X 18 volumes, ausência explícita, validator parity, compartilhamento e reversão, desvinculação, filtros, preservação do histórico, correções por ID e idempotência')
 })()`,ctx)})().catch(e=>{console.error(e);process.exitCode=1})
