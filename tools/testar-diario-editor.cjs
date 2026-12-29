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
      for(const kind of ['thought','idea']){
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
          const top=row('pair'),title=formField(top,'Título'),day=formField(top,'Data','2026-12-29',null,'date'),body=formField(row('wide'),'Texto','',null,'textarea')
          const modal={contentEl:c,titleEl:document.querySelector('.modal-title'),scope:{register(){}}}
          writing(modal);window.diaryState=diary176(modal,title,day,body,${JSON.stringify(kind)})
        })()`})
        const editor=page.locator('.ph-diary-paper'),text=editor.locator('textarea'),title=editor.locator('input')
        assert.equal(await editor.locator('button').count(),0,'Editor sem botões de formatação')
        assert.equal(await page.locator('.ph-line.ph-pair button').count(),2,'Mantém os dois tipos')
        const box=await editor.boundingBox(),t=await title.boundingBox(),b=await text.boundingBox()
        assert(box&&t&&b)
        assert(Math.abs(t.x-b.x)<1,'Título e texto alinhados')
        assert(b.width>=box.width-32 && t.width>=box.width-32,'Campos ocupam a largura útil')
        assert(b.x>=box.x && b.x+b.width<=box.x+box.width+1,'Sem transbordamento')
        assert.equal(await page.locator('.ph-diary-count').textContent(),'0 palavras')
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
        await page.getByRole('button',{name:other,exact:true}).click()
        assert.equal(await page.evaluate(()=>window.diaryState.value),kind==='idea'?'thought':'idea')
        assert.equal(await text.inputValue(),'duas palavras')
      }
    }
    console.log('Diário: 8 combinações de tipo/largura, largura útil, atalhos e contador OK.')
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1})
