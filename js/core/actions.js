"use strict";
/* ============ actions ============ */
const selItem=()=>S.items.find(i=>i.id===S.sel);
let snapSkip=null;
S.sels=[];
const group=()=>S.sel||S.selWin?[]:S.sels.map(id=>S.items.find(i=>i.id===id)).filter(Boolean);
const targets=()=>{const it=S.items.find(i=>i.id===S.sel);return it?[it]:group();};
function setGroup(ids){ids=[...new Set(ids)];S.selWin=null;S.selWard=null;S.selFace=null;if(ids.length<=1){S.sels=[];S.sel=ids[0]||null;}else{S.sels=ids;S.sel=null;}buildInspector();renderDyn();}
function toggleSel(id){const cur=targets().map(i=>i.id),i=cur.indexOf(id);if(i>=0)cur.splice(i,1);else cur.push(id);setGroup(cur);}
function select(id){S.sel=id;S.sels=[];S.selWin=null;S.selWard=null;S.selFace=null;buildInspector();renderDyn();}
function selectWin(id){S.sel=null;S.sels=[];S.selWard=null;S.selFace=null;S.selWin=id;buildInspector();renderDyn();}
function selectFace(id){S.sel=null;S.sels=[];S.selWin=null;S.selWard=null;S.selFace=id;buildInspector();renderDyn();}
function selectWard(i){S.sel=null;S.sels=[];S.selWin=null;S.selFace=null;S.selWard=i;buildInspector();renderDyn();}
const selWin=()=>S.windows.find(w=>w.id===S.selWin);
function okWin(w){
 if(w.x0<w.lim[0]||w.x1>w.lim[1]||w.x1-w.x0<30)return false;
 const ov=(a0,a1,b0,b1)=>a0<b1&&b0<a1;
 for(const d of DOORS)if(ov(w.x0,w.x1,d.op[0],d.op[2])&&ov(w.y0,w.y1,d.op[1],d.op[3]))return false;
 for(const o of S.windows)if(o.id!==w.id&&ov(w.x0,w.x1,o.x0,o.x1)&&ov(w.y0,w.y1,o.y0,o.y1))return false;
 return true;}
function setWin(w,patch,commitIt){const n={...w,...patch};if(!okWin(n)){toast('Window must stay on its wall, clear of doors and other windows');return false;}Object.assign(w,patch);renderPlan();renderDyn();if(commitIt)commit();return true;}
function addItem(key){const c=CATMAP[key],r=svg.getBoundingClientRect();
 let x=V.x+r.width/V.k/2,y=V.y+r.height/V.k/2;
 const room=WALK.find(q=>x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3]);if(!room){x=200;y=200;}
 const it=mk(key,Math.round(x),Math.round(y),0);S.items.push(it);S.sel=it.id;S.selWin=null;buildInspector();commit();render();return it;}
function delSel(){const t=targets();if(!t.length)return;S.items=S.items.filter(i=>!t.includes(i));S.sel=null;S.sels=[];buildInspector();commit();render();}
function dupSel(){const t=targets();if(!t.length)return;const ns=t.map(it=>({...it,id:S.nid++,x:it.x+20,y:it.y+20}));S.items.push(...ns);setGroup(ns.map(n=>n.id));commit();render();}
function rotSel(a){const t=targets().filter(i=>!i.locked);if(!t.length)return;
 if(t.length>1){const cx=t.reduce((q,i)=>q+i.x,0)/t.length,cy=t.reduce((q,i)=>q+i.y,0)/t.length,c=Math.cos(rad(a)),sn=Math.sin(rad(a));for(const i of t){const dx=i.x-cx,dy=i.y-cy;i.x=r1(cx+dx*c-dy*sn);i.y=r1(cy+dx*sn+dy*c);}}
 for(const i of t)i.rot=((i.rot+a)%360+360)%360;commit();render();}
