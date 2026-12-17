const {chromium}=require('playwright');
require('node:fs').mkdirSync('demo',{recursive:true});
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
for(const file of ['index.html','Colon-Joyas.html']){
const p=await browser.newPage({reducedMotion:'reduce',offline:true});
p.setDefaultTimeout(2500);
p.on('pageerror',e=>console.error(e));
await p.goto(require('node:url').pathToFileURL(process.cwd()+'/'+file).href);
for(const width of [320,390,768,1440]){
await p.setViewportSize({width,height:844});
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
if(file==='index.html'&&[390,1440].includes(width))await p.screenshot({path:'demo/'+width+'.jpg',fullPage:true});
await p.click('#categories button:nth-child(3)');
assert.equal(await p.locator('.piece').count(),3);
await p.selectOption('#metal','Plata');
assert.equal(await p.locator('.piece').count(),1);
await p.click('.piece');await p.click('#save');await p.click('#ask');
assert.match(await p.innerText('#msg'),/Cadena Grumet en plata/);
await p.keyboard.press('Escape');await p.click('#heart');await p.click('.piece');await p.click('#save');await p.keyboard.press('Escape');
await p.waitForSelector('.piece',{state:'detached'});
await p.click('[aria-label="Menú"]');await p.click('.choices:nth-of-type(2) button:first-child');
assert.equal(await p.locator('.piece').count(),3);
await p.click('#filters button');await p.fill('#query','cadenas de plata');assert.equal(await p.locator('.piece').count(),1);
for(const word of ['cruces','medallas']){await p.fill('#query',word);assert.equal(await p.locator('.piece').count(),3)}
await p.fill('#query','zzzzz');assert.equal(await p.locator('.piece').count(),0);
await p.click('#filters button');await p.evaluate(()=>scrollTo(0,0));
}
await p.click('[aria-label="Menú"]');await p.click('.choices:nth-of-type(1) button:nth-child(2)');
await p.click('#categories button:nth-child(3)');
assert.equal(await p.inputValue('#metal'),'Plata');
assert.equal(await p.locator('.piece').count(),1);
for(let i=1;i<=10;i++){
await p.selectOption('#type',{index:i});
for(let j=1;j<=3;j++){
await p.selectOption('#metal',{index:j});
assert.equal(await p.locator('.piece').count(),i===10?2:1);
}}
await p.click('#filters button');
for(let i=0;i<4;i++)await p.click('#more');
assert.equal(await p.locator('.piece').count(),33);
console.log(file,'OK');
}
}finally{await browser.close()}
})();
