// Simulação geométrica de um painel Obsidian. Executa draw/queue24 reais
// com DOM fictício que limita scrollTop quando a altura diminui.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../main.js'),'utf8')
const ctx={require:n=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify,Platform:{}}:require(n),module:{exports:{}},crypto:require('node:crypto').webcrypto,console,TextEncoder,TextDecoder,Buffer,Uint8Array,ArrayBuffer,DataView,URL,URLSearchParams,Blob,atob,btoa,setTimeout,clearTimeout,Intl}
vm.createContext(ctx)
vm.runInContext(source+'\n;globalThis.a={scrollHost24,scrollKey24,scrollPoint24,restorePoint24,localScroll24,openScroll24,finishScroll24,deferScroll24,finishLocalScroll24};',ctx)
const a=ctx.a,Diary=ctx.module.exports
const pause=ms=>new Promise(r=>setTimeout(r,ms))
class Events{
 constructor(){this.events=new Map()}
 addEventListener(name,fn){if(!this.events.has(name))this.events.set(name,new Set());this.events.get(name).add(fn)}
 removeEventListener(name,fn){this.events.get(name)?.delete(fn)}
 emit(name,extra={}){for(const fn of this.events.get(name)||[])fn({type:name,...extra})}
}
function fixture(){
 const sc=new Events(),root=new Events(),doc={defaultView:{getComputedStyle:el=>({overflowY:el===sc?'auto':'visible'})},activeElement:null}
 let y=0,height=1200,minHeight='',anchors=[]
 Object.assign(sc,{isConnected:true,clientHeight:400,getBoundingClientRect:()=>({top:100,bottom:500})})
 Object.defineProperties(sc,{scrollHeight:{get:()=>Math.max(height,parseFloat(minHeight)||0)},scrollTop:{get:()=>y,set:v=>{y=Math.max(0,Math.min(v,sc.scrollHeight-sc.clientHeight))}}})
 Object.assign(root,{ownerDocument:doc,parentElement:{parentElement:sc},isConnected:true,style:{overflowAnchor:''},getBoundingClientRect:()=>({top:100-y,bottom:100-y+Math.max(height,parseFloat(minHeight)||0)}),querySelectorAll:()=>anchors,getClientRects:()=>[{}],contains:x=>x?.root===root})
 Object.defineProperty(root.style,'minHeight',{get:()=>minHeight,set:v=>{minHeight=v;sc.scrollTop=y}})
 Object.defineProperty(root,'offsetHeight',{get:()=>sc.scrollHeight})
 const element=(key,top,h=120)=>({getAttribute:k=>k==='data-scroll-key24'?JSON.stringify([key]):null,getBoundingClientRect:()=>({top:100+top-y,bottom:100+top-y+h})})
 const render=(h,items)=>{height=h;anchors=items.map(([key,top])=>element(key,top));sc.scrollTop=y}
 const core=new Diary(),panel={el:root,tab:'Início',sub:'Visão Geral'}
 core.panels=new Set([panel]);core.drawBody24=p=>{p.dirty24=false}
 core.draw(panel);render(1200,[['a',420],['b',550],['c',680]])
 return {sc,root,doc,core,panel,render,element}
}
;(async()=>{
 const {sc,root,doc,core,panel:p,render,element}=fixture()
 assert.equal(a.scrollHost24(root),sc)
 sc.scrollTop=540
 // Redesenho síncrono: limpar a raiz reduziria scrollTop para zero.
 core.drawBody24=()=>{p.dirty24=false;render(20,[]);assert.equal(sc.scrollTop,540);render(1400,[['a',520],['b',650],['c',780]])}
 core.draw(p);assert.equal(sc.scrollTop,640);assert.equal(root.style.minHeight,'');assert.equal(root.style.overflowAnchor,'')
 // Card removido: outra âncora visível permite manter a leitura.
 core.drawBody24=()=>{render(1000,[['c',580]])}
 core.draw(p);assert.equal(sc.scrollTop,440)
 // Diário/Histórico/Recentes assíncronos: preservar até o conteúdo chegar.
 let ticket
 core.drawBody24=()=>{render(50,[]);ticket=a.deferScroll24(p)}
 core.draw(p);assert(ticket);assert.equal(sc.scrollTop,440);assert(root.style.minHeight)
 render(1300,[['c',780]])
 a.finishLocalScroll24(p,ticket);assert.equal(sc.scrollTop,640);assert.equal(root.style.minHeight,'')
 // A rolagem manual durante a espera é soberana.
 core.draw(p);const moved=ticket;sc.emit('wheel');sc.scrollTop=200;render(1300,[['c',880]]);a.finishLocalScroll24(p,moved)
 assert.equal(sc.scrollTop,200);assert.equal(root.style.minHeight,'')
 // Uma resposta de render antigo nunca modifica a posição do novo.
 sc.scrollTop=300;core.draw(p);const stale=ticket;core.draw(p);const fresh=ticket
 a.finishLocalScroll24(p,stale);assert.equal(p.hold24,fresh);assert(root.style.minHeight)
 render(1000,[['z',400]]);a.finishLocalScroll24(p,fresh);assert.equal(sc.scrollTop,300)
 // Uma falha libera o tamanho e os ouvintes.
 core.drawBody24=()=>{throw Error('falha simulada')}
 assert.throws(()=>core.draw(p));assert.equal(root.style.minHeight,'');assert.equal(root.style.overflowAnchor,'')
 // Trocar de página não herda uma âncora da página anterior.
 p.tab='Estante';core.drawBody24=()=>render(300,[]);core.draw(p);assert.equal(sc.scrollTop,0)
 // Recolher a fila conserva a posição do botão Ver Menos; expandir conserva o ponto de leitura.
 render(1600,[['more',1200]]);sc.scrollTop=1100
 const button=element('more',1200)
 a.localScroll24(root,()=>render(800,[['more',400]]),button);assert.equal(sc.scrollTop,300)
 a.localScroll24(root,()=>render(1600,[['more',1200]]));assert.equal(sc.scrollTop,300)
 // Atualização em segundo plano espera fim da rolagem e foco sair do campo.
 let calls=0;core.drawBody24=()=>{calls++;p.dirty24=false}
 sc.emit('scroll');core.queue24(p);await pause(25);assert.equal(calls,0)
 await pause(210);assert.equal(calls,1)
 doc.activeElement={root,matches:()=>true};core.queue24(p);await pause(25);assert.equal(calls,1);assert(p.dirty24)
 doc.activeElement=null;root.emit('focusout');await pause(25);assert.equal(calls,2)
 // Limpeza de recursos quando painel é fechado.
 p.release24();assert.equal(sc.events.get('scroll').size,0);assert.equal(root.events.get('focusout').size,0)
 for(const n of ['wheel','touchmove','pointerdown','keydown'])assert.equal(sc.events.get(n).size,0)
 assert(source.includes("scrollKey24(out.createDiv(),'launch',x.f.path)"))
 assert(source.includes("scrollKey24(dest.createDiv(),'resume',x.f.path)"))
 assert(source.includes("scrollKey24(buy.createDiv(),'buy',x.f.path)"))
 assert(!source.includes('p.returnY'))
 assert(!source.includes("info.phase==='future')art.style.filter='grayscale(1)'"))
 console.log('OK: host real, âncoras, remoção, redimensionamento, espera assíncrona, gesto manual, render obsoleto, falha, troca de aba, Ver Mais/Menos, foco e limpeza.')
})().catch(err=>{console.error(err);process.exitCode=1})
