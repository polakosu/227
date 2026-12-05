"use strict";
/* ============ state ============ */
const LS='floorplan-studio-v1';const HS=matchMedia('(pointer:coarse)').matches?24:10;
const S={items:[],windows:defWin(),selWin:null,sel:null,tool:'select',meas:[],pend:null,nid:1,
  o:{units:'cm',snap:true,grid:false,dims:true,doors:true,gl:true,blue:true,wallH:250}};
let hist=[],hi=-1,V={x:0,y:0,k:1},drag=null;
const $=s=>document.querySelector(s);
const svg=$('#svg'),gPlan=$('#gPlan'),gDyn=$('#gDyn');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rad=d=>d*Math.PI/180;
const isRound=it=>it.kind==='round'||it.key==='rugR';
const r1=v=>Math.round(v*10)/10;
function fmt(v,unit){const u=S.o.units;if(u==='m')return (v/100).toFixed(2)+(unit?' m':'');if(u==='in')return (v/2.54).toFixed(1)+'″';return r1(v)+(unit?' cm':'');}

function mk(key,x,y,rot=0,extra={}){const c=CATMAP[key];return Object.assign({id:S.nid++,key,name:c.name,w:c.w,d:c.d,kind:c.kind,color:c.color,x,y,rot,locked:false,z:c.z||0},c.h?{h:c.h}:{},extra);}
const defH=it=>it.kind==='kallax'?KX(it.rows||2):((CATMAP[it.key]&&CATMAP[it.key].h)||HT[it.key]||80);
const itemH=it=>it.h??defH(it),itemZ=it=>it.z||0;
const ghost=o=>o.kind==='rug'||o.kind==='draw'||o.kind==='led'||o.kind==='mat';
const vOv=(a,b)=>itemZ(a)<itemZ(b)+itemH(b)&&itemZ(b)<itemZ(a)+itemH(a);
