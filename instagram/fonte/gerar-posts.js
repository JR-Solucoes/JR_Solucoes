// node gerar-posts.js  (precisa do Playwright)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file://'+path.join(__dirname,'posts.html'));await p.evaluate(()=>document.fonts.ready);
for(const s of await p.$$('section'))await s.screenshot({path:path.join(__dirname,'../posts',await s.getAttribute('id')+'.png')});
await b.close()})()
