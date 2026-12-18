const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
fs.mkdirSync('demo',{recursive:true});
const categorias=['Anillos','Alianzas','Cadenas','Pulseras','Aros','Dijes','Collares','Tobilleras','Conjuntos'];

// Referencia de 456fa13 con el único cambio de categoría de Medallas y Cruces a Dijes.
const referencia='83cabe97f792955592b06984db565a38c37605f742a6961b9b567d522a27f8cb';
const equivalencias=fs.readFileSync('CODIGOS.md','utf8').split('\n')
  .filter(linea=>linea.startsWith('| CJ-')).map(linea=>linea.split(' | ').slice(0,2))
  .map(([anterior,actual])=>[anterior.slice(2),actual]);
const codigos=new Map(equivalencias);
assert.equal(codigos.size,33);
assert.equal(new Set(codigos.values()).size,33);
async function comprobarCatalogo(p){
  const registros=await p.evaluate(()=>items.map(i=>[i.code,i.legacy,i.name,i.desc,i.kind,i.material,art(i)]));
  const filas=registros.map(([actual,...fila])=>{
    assert.equal(actual,codigos.get(fila[0]));
    assert.match(actual,/^CJ[A-Z]{1,2}\d{3}$/);
    return fila;
  });
  assert.equal(filas.length,33);
  assert.equal(new Set(filas.map(f=>f[0])).size,33);
  filas.sort(([a],[b])=>a.localeCompare(b));
  assert.equal(createHash('sha256').update(JSON.stringify(filas)).digest('hex'),referencia);
}
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
const carpeta=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'colon-joyas-'));
const portatil=path.join(carpeta,'Colon-Joyas.html');
try{
fs.copyFileSync('Colon-Joyas.html',portatil);
for(const file of ['index.html','Colon-Joyas.html']){
const p=await browser.newPage({reducedMotion:'reduce',offline:true});
p.setDefaultTimeout(2500);
const errores=[];
p.on('pageerror',e=>errores.push(e.message));
p.on('requestfailed',r=>errores.push(r.url().slice(0,150)));
await p.goto(require('node:url').pathToFileURL(file==='index.html'?path.resolve(file):portatil).href);
await comprobarCatalogo(p);
await p.emulateMedia({reducedMotion:'no-preference'});
assert(await p.evaluate(async()=>{
  const [first,second]=document.querySelectorAll('.piece');
  const dialog=document.querySelector('dialog');
  first.scrollIntoView({block:'center',behavior:'instant'});
  const y=scrollY;
  first.focus();
  first.click();
  const interrupted=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
  const flight=dialog.querySelector(':scope > .art')?.getAnimations()[0];
  if(!flight||dialog.getAnimations().length)throw Error('entrada');
  dialog.close();
  second.click();
  await interrupted;
  if(!dialog.open||!dialog.textContent.includes(second.id)||flight.playState!=='idle')throw Error('interrupción '+flight.playState);
  const closed=new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
  dialog.close();
  await closed;
  return document.activeElement===second&&scrollY===y&&!dialog.querySelector(':scope > .art');
}));
await p.emulateMedia({reducedMotion:'reduce'});
await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
assert.deepEqual(await p.locator('#categories button').allTextContents(),categorias);
assert.deepEqual(await p.locator('#type option').allTextContents(),['Todos',...categorias]);
for(const width of [320,390,768,1440]){
await p.setViewportSize({width,height:844});
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
if(file==='index.html'&&[390,1440].includes(width))await p.screenshot({path:'demo/'+width+'.jpg',fullPage:true});
await p.click('#categories button:nth-child(3)');
assert.equal(await p.locator('.piece').count(),3);
await p.selectOption('#metal','Plata');
assert.equal(await p.locator('.piece').count(),1);
await p.click('.piece');
assert.equal(await p.evaluate(()=>document.querySelector('dialog').getAnimations({subtree:true}).length),0);
await p.click('#save');await p.click('#ask');
assert.match(await p.innerText('#msg'),/Cadena Grumet en plata/);
await p.keyboard.press('Escape');await p.click('#heart');await p.click('.piece');await p.click('#save');await p.keyboard.press('Escape');
await p.waitForSelector('.piece',{state:'detached'});
assert.equal(await p.evaluate(()=>document.activeElement.id),'title');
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
for(const nombre of categorias){
await p.selectOption('#type',nombre);
for(let j=1;j<=3;j++){
await p.selectOption('#metal',{index:j});
assert.equal(await p.locator('.piece').count(),nombre==='Dijes'?3:1);
}}
await p.click('#filters button');
for(let i=0;i<4;i++)await p.click('#more');
assert.equal(await p.locator('.piece').count(),33);
await p.evaluate(()=>{items.reverse();render()});
await comprobarCatalogo(p);
const orden=await p.locator('.piece').evaluateAll(nodos=>nodos.map(n=>n.id));
assert.equal(orden[0],codigos.get('CJ-033'));
for(const code of orden){
  const tarjeta=p.locator('#'+code);
  assert.doesNotMatch(await tarjeta.innerText(),/CJ[A-Z]+[0-9]{3}/);
  await tarjeta.click();
  assert.equal(await p.innerText('#detail .referencia'),'Ref. '+code);
  await p.click('#ask');
  assert((await p.innerText('#msg')).includes('('+code+')'));
  await p.keyboard.press('Escape');
}
for(const [anterior,actual] of codigos){
  for(const busqueda of [anterior,actual.toLowerCase()]){
    await p.fill('#query',busqueda);
    assert.equal(await p.locator('.piece').count(),1);
    assert.equal(await p.locator('.piece').getAttribute('id'),actual);
  }
}
await p.click('[aria-label="Menú"]');
assert.deepEqual(await p.locator('.choices').last().locator('button').allTextContents(),categorias);
await p.getByRole('dialog').getByRole('button',{name:'Dijes',exact:true}).click();
await p.click('#more');
assert.equal(await p.locator('.piece').count(),9);
for(const [term,count] of [['dijes',9],['medalla',3],['cruz',3],['dijes de plata',3]]){
  await p.fill('#query',term);
  if(await p.isVisible('#more'))await p.click('#more');
  assert.equal(await p.locator('.piece').count(),count);
}
assert.deepEqual(errores,[]);
await p.close();
console.log(file,'OK');
}
}finally{await browser.close();fs.unlinkSync(portatil);fs.rmdirSync(carpeta)}
})();
