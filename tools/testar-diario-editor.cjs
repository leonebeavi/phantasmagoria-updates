#!/usr/bin/env node
'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const { chromium } = require('playwright')
const js = fs.readFileSync(process.argv[2] || 'core/main.js','utf8')
const css = fs.readFileSync(process.argv[3] || 'core/phantasmagoria.css','utf8')
const trecho = (a,b) => {
  const i=js.indexOf(a), j=js.indexOf(b,i+1)
  assert(i>=0 && j>i,a)
  return js.slice(i,j)
}
const code = [
  trecho('const labelType=','function draft10('),
  trecho('function formField(','function manual1517('),
  trecho('function diary176(','// O conjunto completo')
].join('\n')
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.env.CHROME||undefined,args:['--no-sandbox']})
  try {
    const page=await browser.newPage()
    for(const size of [{width:1280,height:1440},{width:768,height:1024},{width:430,height:900},{width:320,height:568}]){
      await page.setViewportSize(size)
      for(const kind of ['thought','idea'])for(const edit of [false,true]){
        await page.setContent('<main class="modal ph-form-modal" style="margin:0 auto;padding:20px"><h2 class="modal-title"></h2><div class="modal-content ph-form"><div class="ph-fields"></div><div class="ph-foot"></div></div></main>')
        await page.addStyleTag({content:'*{box-sizing:border-box} body{margin:0;--background-modifier-border:#333;--interactive-accent:#ad81f6;--text-muted:#aaa;background:#141414;color:#ccc}'+css})
        await page.addScriptTag({content:`(() => {
          HTMLElement.prototype.createEl=function(tag,o={}){
            const el=document.createElement(tag); if(o.cls)el.className=o.cls;if(o.text)el.textContent=o.text;if(o.value)el.value=o.value;this.append(el);return el
          }
          HTMLElement.prototype.createDiv=function(o){return this.createEl('div',o)}
          HTMLElement.prototype.createSpan=function(o){return this.createEl('span',o)}
          HTMLElement.prototype.addClass=function(c){this.classList.add(c)}
          HTMLElement.prototype.setText=function(s){this.textContent=s}
          const media=[], present=s=>s, quietField657=(el,s)=>el.setAttribute('aria-label',s), quiet657=()=>{}, setIcon=()=>{}
          const button=(parent,label,fn)=>{const b=parent.createEl('button',{text:label});b.onclick=fn;return b}
          ${code}
          const c=document.querySelector('.ph-form'),form=c.querySelector('.ph-fields'), row=layout=>form.createDiv({cls:'ph-line ph-'+layout})
          const top=row('twoone'),title=formField(top,'Título',${JSON.stringify(edit?'Título salvo':'')}),day=formField(top,'Data','2026-12-29',null,'date'),body=formField(row('wide'),'Texto',${JSON.stringify(edit?'texto salvo':'')},null,'textarea')
          const modal={contentEl:c,titleEl:document.querySelector('.modal-title'),scope:{register(){}}}
          modal.titleEl.setText(${JSON.stringify(edit?'Editar '+(kind==='idea'?'Ideia':'Pensamento'):'Novo')});writing(modal);window.diaryState=diary176(modal,title,day,body,${JSON.stringify(kind)},${edit})
        })()`})
        const editor=page.locator('.ph-diary-paper'),text=editor.locator('textarea'),title=editor.locator('input')
        assert.equal(await editor.locator('button').count(),0,'Editor sem botões de formatação')
        assert.equal(await page.locator('.ph-line.ph-twoone button').count(),edit?1:2,'Tipo original fixo na edição; dois tipos na criação')
        if(edit){assert.equal(await title.inputValue(),'Título salvo');assert.equal(await text.inputValue(),'texto salvo');assert.equal(await page.locator('.ph-line.ph-twoone button').isDisabled(),true);assert.match(await page.locator('.modal-title').textContent(),/^Editar /)}
        const box=await editor.boundingBox(),t=await title.boundingBox(),b=await text.boundingBox()
        assert(box&&t&&b)
        assert.equal(await title.evaluate(e=>getComputedStyle(e).fontSize),edit?'16px':'18px','Título mais compacto somente na edição')
        assert.equal(await text.evaluate(e=>getComputedStyle(e).fontSize),edit?'14px':'16px','Texto mais compacto somente na edição')
        assert(Math.abs(t.x-b.x)<1,'Título e texto alinhados')
        assert(b.width>=box.width-32 && t.width>=box.width-32,'Campos ocupam a largura útil')
        assert(b.x>=box.x && b.x+b.width<=box.x+box.width+1,'Sem transbordamento')
        assert.equal(await page.locator('.ph-diary-count').textContent(),edit?'2 palavras':'0 palavras')
        assert.equal(await page.evaluate(()=>window.diaryState.value),kind)
        await text.fill('duas palavras')
        assert.equal(await page.locator('.ph-diary-count').textContent(),'2 palavras')
        await text.selectText()
        await page.keyboard.press('Control+b')
        assert.equal(await text.inputValue(),'**duas palavras**')
        await page.keyboard.press('Control+b')
        assert.equal(await text.inputValue(),'duas palavras')
        await page.keyboard.press('Control+i')
        assert.equal(await text.inputValue(),'_duas palavras_')
        await page.keyboard.press('Control+i')
        assert.equal(await text.inputValue(),'duas palavras')
        const other=kind==='idea'?'Pensamento':'Ideia'
        if(!edit){await page.getByRole('button',{name:other,exact:true}).click();assert.equal(await page.evaluate(()=>window.diaryState.value),kind==='idea'?'thought':'idea')}
        else{await page.evaluate(v=>window.diaryState.value=v,kind==='idea'?'thought':'idea');assert.equal(await page.evaluate(()=>window.diaryState.value),kind)}
        assert.equal(await text.inputValue(),'duas palavras')
      }
    }
    // Os estilos reais do Diário são montados pelo núcleo durante a abertura do painel.
    const journal=js.split('\n').filter(line=>line.startsWith('.ph-home')&&(/\.journal611.*(?:corner161|read654|ph-note-card\{)|\.corner161>button\.echo-star/.test(line))).join('\n')
    for(const width of [320,768,1280]){
      await page.setViewportSize({width,height:900})
      await page.setContent('<main class="ph-home"><div class="journal611"><article class="ph-event ph-note-card" style="--ph-ink:#ee88b3"><div class="corner161"><button class="echo-star" aria-label="Favorito">☆</button></div><div class="ph-comment"><div class="table-wrapper"><table><thead><tr><th>Meta</th><th>Semana</th></tr></thead><tbody><tr><td>Ler</td><td style="text-align:right">16h</td></tr><tr><td>Jogar</td><td>16h</td></tr></tbody></table></div><hr><span class="read654">Ler menos</span></div></article></div></main>')
      await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0;--background-modifier-border:#333;--text-normal:#ddd;--text-muted:#aaa}'+css+'\n'+journal})
      const metrics=await page.evaluate(()=>{const q=s=>document.querySelector(s),box=s=>q(s).getBoundingClientRect(),style=s=>getComputedStyle(q(s));return {card:box('.ph-note-card').toJSON(),star:box('.echo-star').toJSON(),body:box('.ph-comment').toJSON(),table:box('table').toJSON(),read:box('.read654').toJSON(),align:style('td').textAlign,explicit:style('td[style]').textAlign,border:style('table').borderTopColor,divider:style('hr').borderTopColor}})
      assert.equal(metrics.star.width,24,'Mesmo botão de favorito das capas');assert.equal(metrics.star.height,24)
      assert(Math.abs(metrics.star.right-metrics.card.right-6)<2&&Math.abs(metrics.star.bottom-metrics.card.bottom-9)<2,'Estrela sobreposta à borda inferior direita, como nas capas')
      assert(Math.abs((metrics.body.left-metrics.card.left)-(metrics.card.right-metrics.body.right))<2,'Margens iguais no corpo sem capa')
      assert(Math.abs(metrics.table.width-metrics.body.width)<2,'Tabela ocupa a largura útil')
      assert.equal(metrics.align,'center');assert.equal(metrics.explicit,'right');assert.equal(metrics.border,metrics.divider)
      assert(metrics.read.right<=metrics.star.left-2&&metrics.star.left-metrics.read.right<12,'Controle de leitura alinhado à direita, sem invadir a estrela')
      await page.locator('.echo-star').click()
      await page.locator('.read654').evaluate(e=>e.remove())
      assert(await page.evaluate(()=>{const card=document.querySelector('.ph-note-card'),body=document.querySelector('.ph-comment');return Math.abs(card.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom-14)<2}),'O favorito sobreposto não aumenta a margem inferior do texto')
    }
    console.log('Diário: 16 combinações de tipo/largura/criação e edição, largura útil, atalhos, tipo original e contador OK.')
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
