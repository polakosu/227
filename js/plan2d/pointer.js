"use strict";
/* ============ pointer interaction ============ */
const pts=new Map();let pinch=null;
function snapMove(it,nx,ny,alt){
 let x=nx,y=ny;
 if(S.o.grid){x=Math.round(x/10)*10;y=Math.round(y/10)*10;}
 if(S.o.snap&&!alt){
  const b=aabb({...it,x,y}),tol=7/V.k,xs=[],ys=[];
  for(const r of WALK){xs.push(r[0],r[2]);ys.push(r[1],r[3]);}
  for(const f of FIX){xs.push(f.x0,f.x1);ys.push(f.y0,f.y1);}
  for(const o of S.items){if(o===it||ghost(o)||(snapSkip&&snapSkip.has(o)))continue;const a=aabb(o);xs.push(a.x0,a.x1);ys.push(a.y0,a.y1);}
  let bx=null,by=null;
  for(const v of xs)for(const e of[b.x0,b.x1]){const dd=v-e;if(Math.abs(dd)<=tol&&(bx===null||Math.abs(dd)<Math.abs(bx)))bx=dd;}
  for(const v of ys)for(const e of[b.y0,b.y1]){const dd=v-e;if(Math.abs(dd)<=tol&&(by===null||Math.abs(dd)<Math.abs(by)))by=dd;}
  if(bx!==null)x+=bx;if(by!==null)y+=by;}
 return[x,y];}
function snapPoint(p){let best=null,bd=12/V.k;
 const cand=[];for(const r of WALK){cand.push([r[0],r[1]],[r[2],r[1]],[r[0],r[3]],[r[2],r[3]]);}
 for(const f of FIX)cand.push([f.x0,f.y0],[f.x1,f.y0],[f.x0,f.y1],[f.x1,f.y1]);
 for(const o of S.items)cand.push(...corners(o));
 for(const c of cand){const d=Math.hypot(c[0]-p[0],c[1]-p[1]);if(d<bd){bd=d;best=c;}}
 return best?[best[0],best[1]]:p;}
svg.addEventListener('pointerdown',e=>{
 pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pts.size===2){const [a,b]=[...pts.values()];drag=null;pinch={d:Math.hypot(a.x-b.x,a.y-b.y),k:V.k};return;}
 svg.setPointerCapture(e.pointerId);
 const w=world(e);
 if(S.tool==='measure'&&e.button===0){const p=snapPoint(w);
  if(!S.pend)S.pend=p;else{S.meas.push([S.pend,p]);S.pend=null;}renderDyn();return;}
 if(S.tool==='text'&&e.button===0){const t={id:S.nid++,kind:'draw',shape:'text',name:'Text',color:DP.color,sw:DP.sw,fill:false,x:r1(w[0]),y:r1(w[1]),w:Math.round(4*18*.55),d:18,rot:0,locked:false};
  S.items.push(t);setTool('select');S.sel=t.id;buildInspector();commit();render();toast('Edit the text in the Name box →');return;}
 if(DRAWTOOLS.includes(S.tool)&&e.button===0){const p=S.tool==='pen'?w:snapPoint(w);S.draft={shape:S.tool,a:p,pts:[p],cur:p};drag={type:'draw'};renderDyn();return;}
 if(e.button===1){drag={type:'pan',cx:e.clientX,cy:e.clientY,vx:V.x,vy:V.y};return;}
 const wh=e.target.closest('[data-wh]');if(wh&&selWin()){drag={type:'winh',end:wh.dataset.wh,win:selWin()};return;}
 const h=e.target.closest('[data-h]'),g=e.target.closest('[data-id]'),sel=selItem();
 if(h&&sel){drag={type:'h',h:h.dataset.h,s:{...sel},it:sel};return;}
 if(g){const it=S.items.find(i=>i.id===+g.dataset.id);
  if(e.ctrlKey||e.metaKey){toggleSel(it.id);return;}
  const grp=group();if(grp.length>1&&grp.includes(it)){drag={type:'gmove',w0:w,prim:it,starts:grp.map(x=>({it:x,x:x.x,y:x.y}))};snapSkip=new Set(grp);return;}
  select(it.id);if(!it.locked)drag={type:'move',w0:w,x0:it.x,y0:it.y,it};return;}
 const dr=e.target.closest('[data-door]');if(dr){toggleDoor(+dr.dataset.door);return;}
 const wn=e.target.closest('[data-win]');if(wn){const win=S.windows.find(q=>q.id===+wn.dataset.win);selectWin(win.id);drag={type:'win',win,w0:w,x0:win.x0,x1:win.x1};return;}
 const fcl=e.target.closest('[data-face]');if(fcl&&!(e.ctrlKey||e.metaKey)&&S.tool==='select'){selectFace(fcl.dataset.face);return;}
 const wdr=e.target.closest('[data-ward]');if(wdr&&!(e.ctrlKey||e.metaKey)){selectWard(+wdr.dataset.ward);return;}
 if(e.ctrlKey||e.metaKey){drag={type:'marq',base:targets().map(i=>i.id)};S.marq={x0:w[0],y0:w[1],x1:w[0],y1:w[1]};return;}
 select(null);drag={type:'pan',cx:e.clientX,cy:e.clientY,vx:V.x,vy:V.y};
});
svg.addEventListener('pointermove',e=>{
 const w=world(e);$('#hud').textContent=`x ${Math.round(w[0])}  y ${Math.round(w[1])} cm  ·  zoom ${Math.round(V.k*100/0.88)}%`;
 if(pts.has(e.pointerId))pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&pts.size===2){const[a,b]=[...pts.values()];zoomAt(pinch.k*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d/V.k,(a.x+b.x)/2,(a.y+b.y)/2);return;}
 if(S.tool==='measure'&&S.pend){S.pend.cur=snapPoint(w);renderDyn();return;}
 if(!drag)return;
 if(drag.type==='draw'){const d=S.draft;if(!d)return;
  if(d.shape==='pen'){const l=d.pts[d.pts.length-1];if(Math.hypot(w[0]-l[0],w[1]-l[1])>1.5)d.pts.push(w);d.cur=w;}
  else{let p=snapPoint(w);const a=d.a;
   if(e.shiftKey){const dx=p[0]-a[0],dy=p[1]-a[1];
    if(d.shape==='line'){const L=Math.hypot(dx,dy),an=Math.round(Math.atan2(dy,dx)/rad(15))*rad(15);p=[a[0]+L*Math.cos(an),a[1]+L*Math.sin(an)];}
    else{const m=Math.max(Math.abs(dx),Math.abs(dy));p=[a[0]+Math.sign(dx||1)*m,a[1]+Math.sign(dy||1)*m];}}
   d.cur=p;}
  renderDyn();return;}
 if(drag.type==='gmove'){const p=drag.prim,s0=drag.starts.find(q=>q.it===p),[nx,ny]=snapMove(p,s0.x+w[0]-drag.w0[0],s0.y+w[1]-drag.w0[1],e.altKey),dx=nx-s0.x,dy=ny-s0.y;
  for(const q of drag.starts){if(q.it.locked)continue;q.it.x=r1(q.x+dx);q.it.y=r1(q.y+dy);}drag.moved=true;renderDyn();return;}
 if(drag.type==='marq'){S.marq.x1=w[0];S.marq.y1=w[1];renderDyn();return;}
 if(drag.type==='win'){const dx=Math.round(w[0]-drag.w0[0]),win=drag.win;
  let a=drag.x0+dx,b=drag.x1+dx;const wd=b-a;a=Math.max(win.lim[0],Math.min(win.lim[1]-wd,a));b=a+wd;
  if(okWin({...win,x0:a,x1:b})){win.x0=a;win.x1=b;drag.moved=true;renderPlan();renderDyn();}return;}
 if(drag.type==='winh'){const win=drag.win,v=Math.round(w[0]),n=drag.end==='a'?{x0:v}:{x1:v};
  if(okWin({...win,...n})){Object.assign(win,n);drag.moved=true;renderPlan();renderDyn();}return;}
 if(drag.type==='pan'){V.x=drag.vx-(e.clientX-drag.cx)/V.k;V.y=drag.vy-(e.clientY-drag.cy)/V.k;setView();return;}
 const it=drag.it;
 if(drag.type==='move'){const[x,y]=snapMove(it,drag.x0+w[0]-drag.w0[0],drag.y0+w[1]-drag.w0[1],e.altKey);it.x=r1(x);it.y=r1(y);drag.moved=true;renderDyn();return;}
 if(drag.type==='h'){
  const s=drag.s;
  if(drag.h==='rot'){let a=Math.atan2(w[1]-s.y,w[0]-s.x)*180/Math.PI+90;
   if(!e.altKey){a=Math.round(a/15)*15;}else a=Math.round(a);it.rot=((a%360)+360)%360;renderDyn();return;}
  const[lx,ly]=toLocal(s,w[0],w[1]);
  if(isRound(it)){const sz=Math.max(10,Math.round(2*Math.max(Math.abs(lx),Math.abs(ly))));it.w=it.d=sz;renderDyn();return;}
  const sx={nw:-1,n:0,ne:1,e:1,se:1,s:0,sw:-1,w:-1}[drag.h],sy={nw:-1,n:-1,ne:-1,e:0,se:1,s:1,sw:1,w:0}[drag.h];
  let nw=s.w,nd=s.d,cx=0,cy=0;
  if(sx){const ox=-sx*s.w/2;nw=Math.max(it.kind==="led"?2:10,Math.round(sx*(lx-ox)));cx=ox+sx*nw/2;}
  if(sy){const oy=-sy*s.d/2;nd=Math.max(it.kind==="led"?2:10,Math.round(sy*(ly-oy)));cy=oy+sy*nd/2;}
  const c=Math.cos(rad(s.rot)),sn=Math.sin(rad(s.rot));
  it.w=nw;it.d=nd;it.x=r1(s.x+cx*c-cy*sn);it.y=r1(s.y+cx*sn+cy*c);renderDyn();}
});
function finishDraw(){
 const d=S.draft;S.draft=null;if(!d){return;}
 const P=d.shape==='pen'?d.pts:[d.a,d.cur];
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 if(Math.max(x1-x0,y1-y0)<4){renderDyn();return;}
 const w=Math.max(10,x1-x0),dd=Math.max(10,y1-y0),cx=(x0+x1)/2,cy=(y0+y1)/2;
 const it={id:S.nid++,kind:'draw',shape:d.shape==='pen'?'free':d.shape,name:{pen:'Drawing',line:'Line',rect:'Rectangle',ellipse:'Ellipse'}[d.shape],color:DP.color,sw:DP.sw,fill:DP.fill,x:r1(cx),y:r1(cy),w:r1(w),d:r1(dd),rot:0,locked:false};
 if(d.shape==='pen'||d.shape==='line')it.pts=P.map(p=>[+((p[0]-cx)/w).toFixed(4),+((p[1]-cy)/dd).toFixed(4)]);
 S.items.push(it);setTool('select');S.sel=it.id;buildInspector();commit();render();}
const endPtr=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;
 if(drag&&drag.type==='draw')finishDraw();
 if(drag&&drag.type==='marq'){const m=S.marq;S.marq=null;const x0=Math.min(m.x0,m.x1),x1=Math.max(m.x0,m.x1),y0=Math.min(m.y0,m.y1),y1=Math.max(m.y0,m.y1);
  if(x1-x0>3||y1-y0>3)setGroup([...drag.base,...S.items.filter(i=>i.x>=x0&&i.x<=x1&&i.y>=y0&&i.y<=y1).map(i=>i.id)]);else renderDyn();}
 snapSkip=null;
 if(drag&&(drag.type==='gmove'&&drag.moved||drag.type==='move'||drag.type==='h'||drag.moved&&(drag.type==='win'||drag.type==='winh'))){commit();}
 drag=null;};
svg.addEventListener('pointerup',endPtr);svg.addEventListener('pointercancel',endPtr);
svg.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY);},{passive:false});
