import {DEFAULT,FIELDS,PITCHES,ROTATIONS,EXPOSURES,generate,start,apply,undo} from './model.mjs?v=001ae89eb4d0';
const $=id=>document.getElementById(id);
const ns='http://www.w3.org/2000/svg';
const names={ramp:'Ramp Register',radial:'Radial Index',bands:'Band Sheet',cross:'Cross Proof'};
let history=start(),result,selected='0,0';
const fmt=n=>n.toFixed(2);
const pct=n=>fmt(n*100)+'%';

function item(menu,value,label=value) {
  const o=document.createElement('option');
  o.value=String(value);o.textContent=String(label);menu.append(o);
}

function svg(tag,attrs,parent) {
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
  parent.append(el);return el;
}

function showSample() {
  const sample=result.samples.find(x=>x.id===selected);
  $('sample').value=selected;
  $('point').textContent=fmt(sample.x)+', '+fmt(sample.y);
  $('gray').textContent=String(sample.gray)+' / 100';
  $('desired').textContent=pct(sample.target);
  $('radius').textContent=fmt(sample.radius)+' units';
  $('actual').textContent=pct(sample.actual);
  $('cap').textContent=sample.capped?'Radius capped':'Within radius cap';
  $('sample-mark').setAttribute('transform',`translate(${sample.x} ${sample.y})`);
}

function render() {
  const s=history.present;
  for(const k of ['field','pitch','rotation','exposure'])$(k).value=String(s[k]);
  result=generate(s);
  $('specimen').textContent=names[s.field];
  $('dots').replaceChildren();
  $('sample').replaceChildren();
  for(const sample of result.samples) {
    if(sample.radius>0)svg('circle',{cx:sample.x,cy:sample.y,r:sample.radius,fill:'#27333d','data-sample':sample.id},$('dots'));
    item($('sample'),sample.id,`[${sample.i}, ${sample.j}] ${fmt(sample.x)}, ${fmt(sample.y)}`);
  }
  if(!result.samples.some(x=>x.id===selected))selected='0,0';
  $('count').textContent=String(result.count);
  $('visible').textContent=String(result.visible);
  $('capped').textContent=String(result.capped);
  $('mean-target').textContent=pct(result.meanTarget);
  $('mean-actual').textContent=pct(result.meanActual);
  $('undo').disabled=history.past.length===0;
  $('status').textContent='Applied frame shown. '+history.past.length+' undo steps.';
  showSample();
}

for(const field of FIELDS)item($('field'),field,names[field]);
for(const pitch of PITCHES)item($('pitch'),pitch);
for(const angle of ROTATIONS)item($('rotation'),angle);
for(const exposure of EXPOSURES)item($('exposure'),exposure);
for(const name of ['field','pitch','rotation','exposure'])$(name).addEventListener('change',()=>{
  $('status').textContent='Draft changed. Apply frame to resample the field.';
});
$('apply').addEventListener('click',()=>{
  history=apply(history,{field:$('field').value,pitch:Number($('pitch').value),rotation:Number($('rotation').value),exposure:Number($('exposure').value)});
  render();
});
$('sample').addEventListener('change',()=>{selected=$('sample').value;showSample()});
$('undo').addEventListener('click',()=>{history=undo(history);render()});
$('reset').addEventListener('click',()=>{history=start();selected='0,0';render()});
render();
