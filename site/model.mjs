export const FIELD={width:360,height:240};
export const FIELDS=['ramp','radial','bands','cross'];
export const PITCHES=[20,30,40,60];
export const ROTATIONS=[-45,-30,-15,0,15,30,45];
export const EXPOSURES=[-20,-10,0,10,20];
export const DEFAULT={field:'ramp',pitch:30,rotation:0,exposure:0};
export const HISTORY_LIMIT=40;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const EPS=1e-9;

export function validate(s) {
  if(!s||!FIELDS.includes(s.field)||!PITCHES.includes(s.pitch)||!ROTATIONS.includes(s.rotation)||!EXPOSURES.includes(s.exposure)) {
    throw new TypeError('Invalid synthetic sample settings.');
  }
  return s;
}

export function gray(field,x,y) {
  if(!FIELDS.includes(field)||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>360||y<0||y>240) {
    throw new RangeError('Outside synthetic field.');
  }
  if(field==='ramp')return Math.round(100*x/360);
  if(field==='radial')return Math.round(clamp(100*Math.hypot(x-180,y-120)/Math.hypot(180,120),0,100));
  if(field==='bands')return Math.round(clamp(50+50*Math.cos(2*Math.PI*(x+y)/120),0,100));
  return Math.round(100*Math.min(Math.abs(x-180)/180,Math.abs(y-120)/120));
}

export function dot(grayValue,pitch,exposure) {
  if(!Number.isInteger(grayValue)||grayValue<0||grayValue>100||!PITCHES.includes(pitch)||!EXPOSURES.includes(exposure)) {
    throw new TypeError('Invalid dot input.');
  }
  const target=clamp((100-grayValue+exposure)/100,0,1);
  const requested=pitch*Math.sqrt(target/Math.PI);
  const cap=.45*pitch;
  const radius=Math.min(requested,cap);
  const actual=Math.PI*radius*radius/(pitch*pitch);
  return {target,radius,actual,capped:requested>cap+EPS};
}

export function generate(s) {
  validate(s);
  const angle=s.rotation*Math.PI/180,c=Math.cos(angle),t=Math.sin(angle);
  const p=s.pitch,margin=p/2;
  const samples=[];
  for(let j=-12;j<=12;j++) {
    for(let i=-12;i<=12;i++) {
      const x=180+p*(i*c-j*t),y=120+p*(i*t+j*c);
      if(x<margin-EPS||x>360-margin+EPS||y<margin-EPS||y>240-margin+EPS)continue;
      const value=gray(s.field,x,y);
      samples.push({id:i+','+j,i,j,x,y,gray:value,...dot(value,p,s.exposure)});
    }
  }
  const average=key=>samples.reduce((sum,x)=>sum+x[key],0)/samples.length;
  return {samples,count:samples.length,visible:samples.filter(x=>x.radius>0).length,
    capped:samples.filter(x=>x.capped).length,meanTarget:average('target'),meanActual:average('actual')};
}

export function start() {
  return {present:{...DEFAULT},past:[]};
}

export function apply(history,draft) {
  validate(draft);
  const next={field:draft.field,pitch:draft.pitch,rotation:draft.rotation,exposure:draft.exposure};
  if(Object.keys(next).every(key=>next[key]===history.present[key]))return history;
  return {present:next,past:[...history.past,{...history.present}].slice(-HISTORY_LIMIT)};
}

export function undo(history) {
  if(!history.past.length)return history;
  return {present:{...history.past.at(-1)},past:history.past.slice(0,-1)};
}
