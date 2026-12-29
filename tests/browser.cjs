const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/dotfield-print-bureau/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);
  if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});

async function text(page,id,value) {
  assert.equal(await page.locator('#'+id).textContent(),String(value),id);
}

async function counts(page,count,visible,capped,target,actual) {
  for(const [id,value] of [['count',count],['visible',visible],['capped',capped],['mean-target',target],['mean-actual',actual]])await text(page,id,value);
  assert.equal(await page.locator('#dots circle').count(),visible);
  assert.equal(await page.locator('#sample option').count(),count);
}

async function circle(page,id,x,y,r) {
  const el=page.locator('#dots circle[data-sample="'+id+'"]');
  assert.equal(await el.count(),1);
  for(const [name,value] of [['cx',x],['cy',y],['r',r]]) {
    assert.ok(Math.abs(Number(await el.getAttribute(name))-value)<1e-7,name);
  }
}

async function overflow(page) {
  const result=await page.evaluate(()=>({
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName).slice(0,8)
  }));
  assert.ok(result.width<=result.viewport,JSON.stringify(result));
}

async function journey(browser,url,width,motion) {
  const context=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});
  const page=await context.newPage(),errors=[],outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url())});
  for(const name of ['', 'work.html','ramp.html','radial.html','bands.html','cross.html','studio.html','privacy.html']) {
    const response=await page.goto(url+name);assert.equal(response.status(),200);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
    await overflow(page);
  }
  await page.goto(url);await page.locator('nav a[href="./lab.html"]').click();
  await page.locator('#dots circle').first().waitFor({state:'visible'});
  await counts(page,77,77,28,'50.00%','44.32%');
  await circle(page,'0,0',180,120,11.968268412042981);
  await text(page,'point','180.00, 120.00');
  await text(page,'gray','50 / 100');
  await text(page,'desired','50.00%');
  await text(page,'radius','11.97 units');
  await text(page,'actual','50.00%');
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#sample').selectOption('-5,0');
  await text(page,'point','30.00, 120.00');
  await text(page,'gray','8 / 100');
  await text(page,'cap','Radius capped');
  await circle(page,'-5,0',30,120,13.5);
  assert.equal(await page.locator('#sample-mark').getAttribute('transform'),'translate(30 120)');
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#pitch').focus();
  await page.keyboard.press('ArrowUp');
  await text(page,'status','Draft changed. Apply frame to resample the field.');
  await counts(page,77,77,28,'50.00%','44.32%');
  if(width<=390)await page.locator('#apply').tap();
  else await page.locator('#apply').click();
  await counts(page,187,187,66,'50.00%','44.04%');
  await page.locator('#sample').selectOption('0,0');
  await circle(page,'0,0',180,120,7.978845608028654);
  await text(page,'radius','7.98 units');
  await page.locator('#undo').click();
  await counts(page,77,77,28,'50.00%','44.32%');
  await page.locator('#rotation').selectOption('30');
  await page.locator('#exposure').selectOption('20');
  await page.locator('#apply').click();
  await counts(page,79,79,45,'68.57%','54.93%');
  await text(page,'desired','70.00%');
  await text(page,'actual','63.62%');
  await circle(page,'0,0',180,120,13.5);
  await circle(page,'1,0',180+30*Math.cos(Math.PI/6),135,13.434347973244153);
  await text(page,'cap','Radius capped');
  await page.locator('#undo').click();
  await counts(page,77,77,28,'50.00%','44.32%');
  await page.locator('#field').selectOption('radial');
  await page.locator('#apply').click();
  await counts(page,77,77,21,'51.74%','48.26%');
  await text(page,'gray','0 / 100');
  await text(page,'desired','100.00%');
  await text(page,'actual','63.62%');
  await page.locator('#reset').click();
  await counts(page,77,77,28,'50.00%','44.32%');
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#apply').click();
  assert.equal(await page.locator('#undo').isDisabled(),true);
  await page.locator('#field').selectOption('bands');
  await page.locator('#exposure').selectOption('-20');
  await page.locator('#apply').click();
  await text(page,'gray','0 / 100');
  await text(page,'desired','80.00%');
  const actual=await page.locator('#dots circle').count();
  const sampleCount=await page.locator('#sample option').count();
  assert.ok(actual<sampleCount,'Zero-radius dots should not be drawn.');
  await page.locator('#reset').click();
  await counts(page,77,77,28,'50.00%','44.32%');
  await overflow(page);
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),motion==='reduce');
  const response=await page.goto(url+'missing');assert.equal(response.status(),404);
  assert.equal(await page.locator('h1').textContent(),'Off the sheet.');
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
  await context.close();console.log('Passed',width,motion);
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;let browser;
  try{
    assert.ok(process.env.CHROMIUM_PATH,'Existing Chrome required');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
    for(const w of [1280,768,390,320])for(const m of ['no-preference','reduce'])await journey(browser,url,w,m);
  }finally{
    if(browser)await browser.close();server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
