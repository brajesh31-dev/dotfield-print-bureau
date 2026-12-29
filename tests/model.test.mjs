import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {FIELD,FIELDS,PITCHES,ROTATIONS,EXPOSURES,DEFAULT,gray,dot,generate,start,apply,undo,HISTORY_LIMIT} from '../site/model.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);

function grayOracle(field,x,y) {
  let v=0;
  if(field==='ramp')v=x/3.6;
  else if(field==='radial')v=100*Math.sqrt(((x-180)**2+(y-120)**2)/(180**2+120**2));
  else if(field==='bands')v=100*Math.cos(Math.PI*(x+y)/120)**2;
  else v=100*Math.min(Math.abs(x-180)/180,Math.abs(y-120)/120);
  return Math.max(0,Math.min(100,v));
}

test('all 2,020 grayscale/pitch/exposure dot areas, inversion and cap',()=>{
  let cases=0;
  for(let g=0;g<=100;g++)for(const p of PITCHES)for(const e of EXPOSURES) {
    const d=dot(g,p,e),desired=Math.min(1,Math.max(0,(100-g+e)/100));
    const capArea=Math.PI*(9*p/20)**2;
    const idealArea=Math.min(p*p*desired,capArea);
    near(d.target,desired);
    near(Math.PI*d.radius**2,idealArea);
    near(d.actual,idealArea/(p*p));
    assert.equal(d.capped,p*p*desired>capArea+1e-8);
    cases++;
  }
  assert.equal(cases,2020);
});

test('560 configurations, independently enumerated polar lattice, field samples and means',()=>{
  let cases=0;
  for(const field of FIELDS)for(const pitch of PITCHES)for(const rotation of ROTATIONS)for(const exposure of EXPOSURES) {
    const s={field,pitch,rotation,exposure};
    const r=generate(s),expected=new Map();
    for(let i=-20;i<=20;i++)for(let j=-20;j<=20;j++) {
      const length=Math.hypot(i,j)*pitch;
      const angle=Math.atan2(j,i)+rotation*Math.PI/180;
      const x=180+length*Math.cos(angle),y=120+length*Math.sin(angle);
      if(x>=pitch/2-1e-9&&x<=360-pitch/2+1e-9&&y>=pitch/2-1e-9&&y<=240-pitch/2+1e-9) {
        expected.set(i+','+j,[x,y]);
      }
    }
    assert.equal(r.count,expected.size);
    assert.equal(new Set(r.samples.map(x=>x.id)).size,r.count);
    let meanTarget=0,meanActual=0,capped=0,visible=0;
    for(const sample of r.samples) {
      const [x,y]=expected.get(sample.id);
      near(sample.x,x);near(sample.y,y);
      const grayValue=grayOracle(field,sample.x,sample.y);
      // Equivalent trig evaluation may differ at an exact half-integer. The actual rounded
      // grayscale must be a nearest integer, including either floating-point tie.
      assert.ok(Math.abs(sample.gray-grayValue)<=.500000001);
      const desired=Math.min(1,Math.max(0,(100-sample.gray+exposure)/100));
      const area=Math.min(pitch*pitch*desired,Math.PI*(9*pitch/20)**2);
      near(sample.target,desired);
      near(sample.actual,area/(pitch*pitch));
      near(Math.PI*sample.radius**2,area);
      meanTarget+=desired;meanActual+=area/(pitch*pitch);
      if(area<pitch*pitch*desired-1e-8)capped++;
      if(area>0)visible++;
      assert.ok(sample.x-sample.radius>=-1e-8&&sample.x+sample.radius<=360+1e-8);
      assert.ok(sample.y-sample.radius>=-1e-8&&sample.y+sample.radius<=240+1e-8);
    }
    near(r.meanTarget,meanTarget/r.count);near(r.meanActual,meanActual/r.count);
    assert.equal(r.capped,capped);assert.equal(r.visible,visible);
    cases++;
  }
  assert.equal(cases,560);
});

test('every pair of generated dots is nonoverlapping in all lattice geometries',()=>{
  for(const pitch of PITCHES)for(const rotation of ROTATIONS) {
    const {samples}=generate({field:'radial',pitch,rotation,exposure:20});
    for(let i=0;i<samples.length;i++)for(let j=i+1;j<samples.length;j++) {
      const a=samples[i],b=samples[j],distance=Math.hypot(a.x-b.x,a.y-b.y);
      assert.ok(distance>=pitch-1e-8);
      assert.ok(distance>=a.radius+b.radius-1e-8);
    }
  }
});

test('actual default, denser lattice and capped center receipts',()=>{
  assert.deepEqual(FIELD,{width:360,height:240});
  let r=generate(DEFAULT);
  assert.deepEqual([r.count,r.visible,r.capped],[77,77,28]);
  near(r.meanTarget,.5);near(r.meanActual,.4431536408552484);
  let c=r.samples.find(x=>x.id==='0,0');
  assert.deepEqual([c.x,c.y,c.gray,c.target,c.capped],[180,120,50,.5,false]);
  near(c.radius,11.968268412042981);
  r=generate({...DEFAULT,pitch:20});assert.deepEqual([r.count,r.visible,r.capped],[187,187,66]);
  r=generate({...DEFAULT,rotation:30,exposure:20});
  assert.deepEqual([r.count,r.visible,r.capped],[79,79,45]);
  c=r.samples.find(x=>x.id==='0,0');near(c.radius,13.5);assert.equal(c.capped,true);
  near(c.actual,Math.PI*.2025);
});

test('synthetic field anchor values and explicit zero radius',()=>{
  assert.equal(gray('ramp',0,0),0);
  assert.equal(gray('ramp',360,240),100);
  assert.equal(gray('radial',180,120),0);
  assert.equal(gray('radial',0,0),100);
  assert.equal(gray('bands',0,0),100);
  assert.equal(gray('bands',60,0),0);
  assert.equal(gray('cross',180,0),0);
  assert.equal(gray('cross',0,0),100);
  const d=dot(100,20,0);assert.deepEqual(d,{target:0,radius:0,actual:0,capped:false});
  assert.equal(dot(0,20,20).capped,true);
});

test('frame no-op, undo and bounded history',()=>{
  let h=start();
  assert.equal(apply(h,{...DEFAULT}),h);
  const initial=structuredClone(h);
  const next=apply(h,{...DEFAULT,pitch:20});
  assert.deepEqual(undo(next),initial);
  for(let i=0;i<55;i++)h=apply(h,{...DEFAULT,exposure:i%2?10:20});
  assert.equal(h.past.length,HISTORY_LIMIT);
  for(let i=0;i<HISTORY_LIMIT;i++)h=undo(h);
  assert.equal(h.past.length,0);assert.equal(undo(h),h);
  assert.deepEqual(start(),initial);
});

test('unknown field, invalid pitch, angle, exposure or sampling coordinate rejected',()=>{
  for(const changed of [{field:'photo'},{pitch:21},{rotation:7},{exposure:1}])assert.throws(()=>generate({...DEFAULT,...changed}));
  assert.throws(()=>dot(101,20,0));assert.throws(()=>gray('ramp',-1,0));
  assert.throws(()=>gray('unknown',0,0));
});

test('ten pages, nine exact canonicals, eleven unique SVGs and content version links',()=>{
  const base=new URL('../site/',import.meta.url),read=name=>fs.readFileSync(new URL(name,base));
  const files=fs.readdirSync(base).filter(x=>x.endsWith('.html'));
  assert.equal(files.length,10);const canon=[],refs=new Set();
  for(const name of files) {
    const html=read(name).toString(),url='https://brajesh31-dev.github.io/dotfield-print-bureau/'+(name==='index.html'?'':name);
    const actual=Array.from(html.matchAll(/<link rel="canonical" href="([^"]+)">/g),m=>m[1]);
    assert.deepEqual(actual,name==='404.html'?[]:[url]);canon.push(...actual);
    assert.ok(html.includes("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'"));
    for(const m of html.matchAll(/(?:href|src)="\.\/([^"#?]*)(?:\?v=([0-9a-f]{12}))?"/g)) {
      const f=m[1]||'index.html';assert.ok(read(f).length>0);
      if(m[2]){assert.equal(crypto.createHash('sha256').update(read(f)).digest('hex').slice(0,12),m[2]);refs.add(f)}
    }
  }
  assert.equal(new Set(canon).size,9);
  const art=fs.readdirSync(new URL('art/',base));assert.equal(art.length,11);
  assert.equal(new Set(art.map(x=>crypto.createHash('sha256').update(read('art/'+x)).digest('hex'))).size,11);
  assert.equal(refs.size,13);
  assert.ok(read('lab.mjs').toString().includes('model.mjs?v='+crypto.createHash('sha256').update(read('model.mjs')).digest('hex').slice(0,12)));
});
