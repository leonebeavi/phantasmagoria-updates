'use strict'
// node tools/testar-958-layout.cjs core/main.js core/phantasmagoria.css
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const source=fs.readFileSync(process.argv[2]||'core/main.js','utf8')
const css=fs.readFileSync(process.argv[3]||'core/phantasmagoria.css','utf8')
const base=fs.readFileSync(require.resolve('./testar-800-interface.cjs'),'utf8')
const {harness,style}=Function('source','require',base.slice(base.indexOf('const icons='),base.indexOf('const program=harness'))+'\nreturn {harness,style}')(source,require)
assert(source.includes("['Verificar Atualizações','Atualizar Catálogo','Backup e Recuperação']"))
const renderStart=source.lastIndexOf("root.createEl('style',{text:`",source.indexOf('${mediaCSS347}'))
const renderStyles=source.slice(renderStart,source.indexOf('`})',renderStart)+3)
const program=harness+'\nreturn (()=>{\n'+source+'\n;(()=>{\n'+style+'\n document.head.appendChild(sheet)})();\n;(()=>{const root=document.body;'+renderStyles+'})();\n})();'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:1000,height:850}})
  await page.addStyleTag({content:css})
  await page.evaluate(program=>Function('icons','touch',program)({},false),program)
  await page.evaluate(()=>{
   const root=document.body.createDiv({cls:'ph-home'})
   root.style.setProperty('--text-muted','#999')
   root.innerHTML='<div class="ph-nav"></div><div class="mediaFrame347"><div class="ph-bar authorShelves1713 shelfTabs21 mediaToggles346"></div></div><div class="ph-bar recommendControls370 filterWide313"></div><div class="resume650"><div style="--ink650:#d35b97"><div class="copy650"><small class="regularPrice957">R$ 80</small></div></div></div>'
   const nav=root.querySelector('.ph-nav'),media=root.querySelector('.mediaToggles346'),controls=root.querySelector('.recommendControls370')
   function add(host,name,cls=''){const b=document.createElement('button');b.className='pd-control '+cls;b.textContent=name;host.append(b);return b}
   add(nav,'♥','partner-global240 ph-action')
   for(const label of ['Início','Estante','Autores','Coleções','Recomendado','Diário'])add(nav,label)
   for(let i=0;i<5;i++)add(nav,'•','ph-action')
   for(const label of ['Todas','Livros','Quadrinhos','Mangás','Anime','Séries','Filmes','Jogos','Outros']){const b=add(media,label);b.dataset.media346=label}
   add(controls,'↓','export580 ph-action');add(controls,'▥','recommendSequence962 ph-action')
   const input=document.createElement('input');input.className='p9-search';controls.append(input)
   for(const [name,cls] of [['Todos',''],['Afinidades','recommendBand372']]){const el=document.createElement('select');el.className=cls;el.add(new Option(name));controls.append(el)}
   add(controls,'#','ph-action')
   const star=add(controls,'★','ph-action curationFilter900'),reset=add(controls,'↺','ph-action')
   window.layout=(width,selected,curation)=>{
    root.style.width=width+'px'
    Array.from(nav.children).forEach((b,i)=>b.classList.toggle('ph-selected',i===selected))
    controls.classList.toggle('curationTools900',curation)
    if(curation&&!star.isConnected)controls.insertBefore(star,reset);else if(!curation)star.remove()
    const rect=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>Math.round(n*100)/100)}
    const specs=el=>({display:getComputedStyle(el).display,box:rect(el),children:Array.from(el.children,rect)})
    const regular=root.querySelector('.regularPrice957'),probe=document.createElement('span');probe.style.color='color-mix(in srgb,#d35b97 65%,#999 35%)';root.append(probe);const expected=getComputedStyle(probe).color;probe.remove()
    return {nav:specs(nav),media:specs(media),controls:specs(controls),price:getComputedStyle(regular).color,expected}
   }
  })
  const verify=(spec,label)=>{
   assert.equal(spec.display,'grid',label)
   const [x,y,w,h]=spec.box
   for(const [a,b,c,d] of spec.children){assert(c>0&&d>0,label+' · tamanho');assert(a>=x-1&&a+c<=x+w+1&&b>=y-1&&b+d<=y+h+1,label+' · limites')}
   for(const [i,[a,b,c,d]] of spec.children.entries())for(const [e,f,g,h] of spec.children.slice(i+1))
    assert(a+c<=e+.1||e+g<=a+.1||b+d<=f+.1||f+h<=b+.1,label+' · sobreposição')
  }
  for(const width of [640,605,500,390,320,280,640])for(const curation of [false,true]){
   const a=await page.evaluate(([width,curation])=>window.layout(width,1,curation),[width,curation])
   const b=await page.evaluate(([width,curation])=>window.layout(width,5,curation),[width,curation])
   for(const k of ['nav','media','controls'])verify(a[k],width+' '+k)
   assert.deepEqual(a.nav,b.nav,'Navegação não depende da seleção')
   assert.deepEqual(a.media,b.media,'Mídias não dependem da seleção')
   assert.equal(a.controls.children[0][1],a.controls.children[2][1],'Exportar e busca na mesma linha')
   assert.equal(a.controls.children[1][1],a.controls.children[2][1],'Sequência e busca na mesma linha')
   assert(a.controls.children[1][0]+a.controls.children[1][2]<=a.controls.children[2][0],'Sequência à esquerda da busca')
   assert.equal(a.controls.children.at(-1)[0],Math.max(...a.controls.children.filter(r=>r[1]===a.controls.children[0][1]).map(r=>r[0])),'Refresh à direita')
   assert.equal(a.controls.children[3][1],a.controls.children[4][1],'Seletores alinhados')
   assert.equal(a.price,a.expected,'Preço regular deve usar cor suavizada do cartão')
  }
  console.log('9.5.8 · botões, geometria responsiva e preço regular OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
