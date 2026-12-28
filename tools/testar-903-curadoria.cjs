'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||'main.js','utf8')
const api=Function('require','module',src+'\nreturn {navTabs903,configTabs903,curationTrusted903,curationShopKey903,curationPriceLimit902,curationPriceLine900,curationCSS900}')((n)=>n==='obsidian'?{Plugin:class{},Modal:class{},Component:class{},MarkdownRenderChild:class{},Notice:class{},parseYaml:JSON.parse,stringifyYaml:JSON.stringify}:require(n),{exports:{}})
assert.deepEqual(api.navTabs903,['Início','Estante','Autores','Coleções','Recomendado','Diário'])
assert.deepEqual(api.configTabs903,[...api.navTabs903,'Cronologia','Estatísticas'])
assert(src.includes("let selected=start('Início')"));assert(src.includes("configTabs903,'Início',tab=>"))
assert(src.includes('for(const name of navTabs903)'))
const key=api.curationShopKey903
assert.equal(key('https://store.steampowered.com/app/1234/Some_Title/?cc=br&l=brazilian'),key('https://store.steampowered.com/app/1234/'))
assert.notEqual(key('https://store.steampowered.com/app/1234/'),key('https://store.steampowered.com/app/1235/'))
assert.notEqual(key('https://store.steampowered.com/app/1234/?cc=us'),key('https://store.steampowered.com/app/1234/?cc=br'))
assert.equal(key('https://www.amazon.com.br/title/dp/B012345678?tag=example&th=1'),key('https://amazon.com.br/dp/B012345678/'))
assert.notEqual(key('https://www.amazon.com.br/dp/B012345678?smid=123'),key('https://www.amazon.com.br/dp/B012345678?smid=456'))
assert(!api.curationTrusted903('https://azuosmetal.com.br/produto/x'));assert(!api.curationTrusted903('https://amazon.com.br.evil.com/dp/B012345678'))
assert(api.curationTrusted903('https://www.amazon.com.br/dp/B012345678'));assert(api.curationTrusted903('https://www.estantevirtual.com.br/livro/x'))
const row={reason:'rare',offers:[{url:'https://www.estantevirtual.com.br/livro/x',price:10000,checkedAt:new Date().toISOString()},{url:'https://azuosmetal.com.br/x',price:1,checkedAt:new Date().toISOString()}]}
assert.equal(api.curationPriceLimit902(row,{curationMax902:3000}).length,1)
const entries=[],node={createEl(t,o){entries.push([t,o]);return this},createSpan(o){entries.push(['span',o]);return this},setAttribute(){}}
api.curationPriceLine900(node,row)
assert.deepEqual(entries.map(x=>x[1].cls),['buyReason290 curationPrice900','curationCurrent900','curationDivider903','curationReason900'])
assert.equal(entries[3][1].text,'Edição Rara')
assert.match(api.curationCSS900,/align-items:center!important/);assert.match(api.curationCSS900,/gap:6px!important/);assert.match(api.curationCSS900,/width:4px;height:4px/)
console.log('9.0.3 · ordem, padrão, domínio, URL equivalente, confiança e preço/motivo OK')
