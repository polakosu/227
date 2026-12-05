"use strict";
/* ============ layout in / out: one format for plan links, browser saves, plans/*.json and Save/Load JSON ============ */
const OPT_BOXES=[['o-snap','snap'],['o-grid','grid'],['o-dims','dims'],['o-doors','doors'],['o-gl','gl'],['o-blue','blue']];

function layoutState(){return JSON.parse(JSON.stringify({items:S.items,nid:S.nid,windows:S.windows,o:S.o}));}

function syncOptionInputs(){
 for(const[id,key]of OPT_BOXES)$('#'+id).checked=S.o[key];
 $('#o-units').value=S.o.units;}

/* Layouts can come from a link or file someone else made, and their values end up in SVG markup:
   keep only known fields, with known types. Throws if it isn't a layout. */
function cleanLayout(o){
 if(!o||typeof o!=='object'||!Array.isArray(o.items)||o.items.length>2000)throw new Error('Not a valid layout');
 const num=(v,d,lo=-5000,hi=5000)=>typeof v==='number'&&isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
 const hex=(v,d)=>/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)?v:d;
 const word=(v,d)=>/^[a-z0-9]{1,20}$/i.test(v)?String(v):d;
 const used=new Set();let maxId=0;
 const id=v=>{let n=Number.isInteger(v)&&v>0&&v<1e9?v:0;if(!n||used.has(n))n=maxId+1;while(used.has(n))n++;used.add(n);maxId=Math.max(maxId,n);return n;};
 const items=o.items.filter(i=>i&&typeof i==='object').map(i=>{
  const r={id:id(i.id),key:word(i.key,'cust'),name:String(i.name??'Item').slice(0,80),w:num(i.w,50,1,2000),d:num(i.d,50,.5,2000),
   kind:word(i.kind,'rect'),color:hex(i.color,'#c8ccd2'),x:num(i.x,200),y:num(i.y,200),rot:num(i.rot,0,-360,360),locked:i.locked===true};
  if(i.z!=null)r.z=num(i.z,0,0,400);
  if(i.h!=null)r.h=num(i.h,80,.1,400);
  if(i.cols!=null)r.cols=Math.round(num(i.cols,2,1,10));
  if(i.rows!=null)r.rows=Math.round(num(i.rows,2,1,10));
  if(typeof i.fill==='boolean')r.fill=i.fill;
  if(r.kind==='draw'){
   r.shape=['free','line','rect','ellipse','text'].includes(i.shape)?i.shape:'rect';r.sw=num(i.sw,3,1,20);
   if(r.shape==='free'||r.shape==='line')r.pts=(Array.isArray(i.pts)?i.pts:[]).slice(0,20000).filter(Array.isArray).map(p=>[num(p[0],0,-5,5),num(p[1],0,-5,5)]);}
  return r;});
 const windows=defWin().map(def=>{
  const w=(Array.isArray(o.windows)?o.windows:[]).find(q=>q&&q.id===def.id);if(!w)return def;
  const x0=num(w.x0,def.x0,def.lim[0],def.lim[1]),x1=num(w.x1,def.x1,def.lim[0],def.lim[1]);
  return{...def,...(x1>x0?{x0,x1}:{}),sill:num(w.sill,def.sill,0,200),hgt:num(w.hgt,def.hgt,30,400)};});
 const src=o.o&&typeof o.o==='object'?o.o:{},opt={wallc:{}};
 for(const[,key]of OPT_BOXES)if(typeof src[key]==='boolean')opt[key]=src[key];
 if(['cm','m','in'].includes(src.units))opt.units=src.units;
 if(src.wallH!=null)opt.wallH=num(src.wallH,250,100,400);
 const wc=src.wallc||o.wallc||{};
 for(const f of ALLFACES){const c=hex(wc[f.id],null);if(c)opt.wallc[f.id]=c;}
 if(Array.isArray(src.wcfg))opt.wcfg=CLOSETS.map((c,i)=>{const q=src.wcfg[i]||{};return{side:WSIDES[q.side]?q.side:WD_DEF[i],swing:q.swing==='in'?'in':'out'};});
 if(Array.isArray(src.wOpen))opt.wOpen=CLOSETS.map((c,i)=>src.wOpen[i]!==false);
 if(src.dOpen&&typeof src.dOpen==='object'){opt.dOpen={};for(const d of DOORS){const k=dKey(d);if(typeof src.dOpen[k]==='boolean')opt.dOpen[k]=src.dOpen[k];}}
 return{items,nid:Math.max(maxId+1,Number.isInteger(o.nid)&&o.nid<1e9?o.nid:0),windows,o:opt};}

function applyLayout(raw){
 const o=cleanLayout(raw);
 S.items=o.items;migrate();S.nid=o.nid;S.windows=o.windows;Object.assign(S.o,o.o);
 S.sel=S.selWin=S.selWard=S.selFace=null;S.sels=[];
 syncOptionInputs();buildCatalog();renderPlan();buildInspector();commit();render();save();}
