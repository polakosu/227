"use strict";
/* ============ inspector ============ */
const I={h:$('#i-h'),z:$('#i-z'),name:$('#i-name'),w:$('#i-w'),d:$('#i-d'),x:$('#i-x'),y:$('#i-y'),r:$('#i-r'),c:$('#i-c')};
function buildInspector(){const it=selItem();$('#insp').hidden=!it;$('#win-insp').hidden=!S.selWin;$('#multi-insp').hidden=group().length<2;$('#ward-insp').hidden=S.selWard==null;$('#wall-insp').hidden=!S.selFace;$('#insp-empty').hidden=!!it||!!S.selWin||group().length>1||S.selWard!=null||!!S.selFace;$('#a-lock').textContent=it&&it.locked?'Unlock':'Lock';}
function updateInspector(it,w){
 if(!it)return;
 const set=(el,v)=>{if(document.activeElement!==el)el.value=v;};
 set(I.name,it.name);set(I.w,r1(it.w));set(I.d,r1(it.d));set(I.x,Math.round(it.x));set(I.y,Math.round(it.y));set(I.r,r1(it.rot));set(I.c,it.color);set($('#i-hex'),it.color);$('#i-hex').style.borderColor='';
 const dr=it.kind==='draw';$('#draw-opts').hidden=!dr;
 document.querySelectorAll('.nodraw').forEach(e=>e.style.display=dr?'none':'');
 if(!dr){set(I.h,r1(itemH(it)));set(I.z,r1(itemZ(it)));}$('#h-clear').hidden=$('#i-clear').hidden=dr;
 if(dr){set($('#i-sw'),it.sw||3);$('#i-fill').checked=!!it.fill;$('#i-fill').parentElement.style.visibility=(it.shape==='rect'||it.shape==='ellipse')?'visible':'hidden';
  $('#i-status').innerHTML=`<div style="color:var(--mut);font-size:12px">${it.shape==='free'?'Freehand':it.shape} · ${fmt(it.w,1)} × ${fmt(it.d,1)}</div>`;return;}
 let m='';
 if(w.wall)m+=`<div class="msg bad">Sticks into a wall or outside the room.</div>`;
 if(w.over.length)m+=`<div class="msg warn">Overlaps: ${esc(w.over.join(', '))}</div>`;
 if(w.doors.length)m+=`<div class="msg warn">Blocks door swing: ${esc(w.doors.join(', '))}</div>`;
 if(!m)m=`<div class="msg ok">Fits — no clashes.</div>`;
 $('#i-status').innerHTML=m+`<div style="color:var(--mut);font-size:12px">${fmt(it.w,1)} × ${fmt(it.d,1)} &nbsp;·&nbsp; ${(it.w*it.d/10000).toFixed(2)} m² footprint · height ${fmt(itemH(it),1)} · from ${fmt(itemZ(it),1)} up</div>`;
 $('#i-clear').innerHTML=clearance(it).map(c=>`<tr><td>${c.n}</td><td>${c.d>=1000?'—':fmt(c.d,1)}${c.hit?' · '+c.hit:''}</td></tr>`).join('');
}
function updateMulti(g){
 if(g.length<2)return;$('#m-title').textContent=g.length+' pieces selected';
 const same=f=>g.every(i=>f(i)===f(g[0]))?r1(f(g[0])):'';
 const set=(el,v)=>{if(document.activeElement!==el)el.value=v;};set($('#m-h'),same(itemH));set($('#m-z'),same(itemZ));
 $('#m-lock').textContent=g.every(i=>i.locked)?'Unlock all':'Lock all';}
const normHex=v=>{v=String(v).trim();if(v[0]!=='#')v='#'+v;if(/^#[0-9a-f]{3}$/i.test(v))v='#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3];return/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():null;};
const WSW=['#ece9e2','#f4f1ea','#c9d3e6','#4a66b8','#1f2b52','#7a9a8a','#d9c3a0','#2a2d36','#b84a4a','#e6b8a2'];
function paintFaces(ids,color){
 S.o.wallc=S.o.wallc||{};ids.forEach(id=>{if(color)S.o.wallc[id]=color;else delete S.o.wallc[id];});save();renderPlan();
 if(typeof T3!=='undefined'&&T3&&T3.paint)ids.forEach(id=>(T3.paint[id]||[]).forEach(m=>m.material.color.set(wcol(id))));renderDyn();}
function updateWall(){
 const f=S.selFace&&faceById(S.selFace);if(!f)return;$('#wl-title').textContent=f.n;
 if(document.activeElement!==$('#wl-c'))$('#wl-c').value=wcol(f.id);if(document.activeElement!==$('#wl-hex')){$('#wl-hex').value=wcol(f.id);$('#wl-hex').style.borderColor='';}}
function bindWall(){
 $('#wl-sw').innerHTML=WSW.map(c=>`<button data-c="${c}" title="${c}" style="width:24px;height:24px;padding:0;background:${c}"></button>`).join('');
 $('#wl-sw').querySelectorAll('button').forEach(b=>b.onclick=()=>paintFaces([S.selFace],b.dataset.c));
 $('#wl-c').oninput=e=>paintFaces([S.selFace],e.target.value);
 $('#wl-hex').oninput=e=>{const h=normHex(e.target.value);e.target.style.borderColor=h?'':'var(--bad)';if(h&&S.selFace)paintFaces([S.selFace],h);};
 $('#wl-hex').onchange=e=>{const h=normHex(e.target.value);if(h)e.target.value=h;else{const f=faceById(S.selFace);if(f)e.target.value=wcol(f.id);}e.target.style.borderColor='';};
 $('#wl-hex').onkeydown=e=>{if(e.key==='Enter')e.target.blur();};
 const cur=()=>normHex($('#wl-hex').value)||$('#wl-c').value;
 $('#wl-room').onclick=()=>{const f=faceById(S.selFace);if(f&&f.room!=='x')paintFaces(FACES.filter(q=>q.room===f.room).map(q=>q.id),cur());else toast('Pick an inside wall first');};
 $('#wl-in').onclick=()=>paintFaces(FACES.map(q=>q.id),cur());
 $('#wl-out').onclick=()=>paintFaces(EXT.map(q=>q.id),cur());
 $('#wl-reset').onclick=()=>paintFaces([S.selFace],null);}
function updateWard(){
 const i=S.selWard;if(i==null)return;const g=wgeom(i);
 $('#wd-title').textContent='Wardrobe '+(i+1)+' · '+fmt(CLOSETS[i][2]-CLOSETS[i][0])+' × '+fmt(CLOSETS[i][3]-CLOSETS[i][1]);
 if(document.activeElement!==$('#wd-side'))$('#wd-side').value=wside(i);if(document.activeElement!==$('#wd-swing'))$('#wd-swing').value=wswing(i);
 $('#wd-open').checked=(S.o.wOpen||[])[i]!==false;
 $('#wd-info').textContent=g.blocked?'Heads-up: this side faces solid wall, so the doors would not be reachable.':'Door width '+fmt(g.len,1)+' (two leaves of '+fmt(g.len/2,1)+').';}
function bindWard(){
 const apply=()=>{S.o.wcfg=S.o.wcfg||[];S.o.wcfg[S.selWard]={side:$('#wd-side').value,swing:$('#wd-swing').value};save();renderPlan();if(typeof T3!=='undefined'&&T3)T3.sdirty=true;renderDyn();};
 $('#wd-side').onchange=apply;$('#wd-swing').onchange=apply;
 $('#wd-open').onchange=e=>{(S.o.wOpen=S.o.wOpen||[true,true,true])[S.selWard]=e.target.checked;save();if(typeof T3!=='undefined'&&T3){T3.sdirty=true;}renderDyn();};}
function shiftZ(list,dz){
 const t=list.filter(i=>i.kind!=='draw'&&!i.locked);if(!t.length)return;
 const zs=t.map(itemZ),lo=Math.min(...zs),hi=Math.max(...zs);let d=dz;
 if(d<0&&lo+d<0){d=-lo;toast('Lowest piece is on the floor');}else if(d>0&&hi+d>400){d=400-hi;toast('Highest piece reached 400 cm');}
 if(!d)return;for(const i of t)i.z=r1(itemZ(i)+d);commit();renderDyn();}
function bindMulti(){bindWard();bindWall();
 {const amt=()=>Math.abs(+$('#m-dz').value)||10;$('#m-up').onclick=()=>shiftZ(group(),amt());$('#m-down').onclick=()=>shiftZ(group(),-amt());}
 $('#m-rl').onclick=()=>rotSel(-90);$('#m-rr').onclick=()=>rotSel(90);$('#m-dup').onclick=dupSel;$('#m-del').onclick=delSel;
 $('#m-lock').onclick=()=>{const g=group(),v=!g.every(i=>i.locked);g.forEach(i=>i.locked=v);commit();renderDyn();};
 $('#m-h').onchange=()=>{const v=+$('#m-h').value;if(!v)return;group().filter(i=>i.kind!=='draw').forEach(i=>i.h=Math.max(1,Math.min(400,v)));commit();renderDyn();};
 $('#m-z').onchange=()=>{const v=$('#m-z').value;if(v==='')return;group().filter(i=>i.kind!=='draw').forEach(i=>i.z=Math.max(0,Math.min(400,+v)));commit();renderDyn();};}
function updateWinInspector(w){
 if(!w)return;const set=(el,v)=>{if(document.activeElement!==el)el.value=v;};
 $('#w-title').textContent=w.n;set($('#w-gap'),w.x0-w.lim[0]);set($('#w-w'),w.x1-w.x0);set($('#w-sill'),w.sill);set($('#w-h'),w.hgt);
 $('#w-info').textContent=`Gap left ${fmt(w.x0-w.lim[0],1)} · gap right ${fmt(w.lim[1]-w.x1,1)} · glass ${(((w.x1-w.x0)*w.hgt)/10000).toFixed(2)} m²`;}
function bindWin(){
 const ap=fn=>()=>{const w=selWin();if(w)fn(w);};
 $('#w-gap').onchange=ap(w=>{const g=+$('#w-gap').value,wd=w.x1-w.x0;setWin(w,{x0:w.lim[0]+g,x1:w.lim[0]+g+wd},true);});
 $('#w-w').onchange=ap(w=>setWin(w,{x1:w.x0+Math.max(30,+$('#w-w').value||30)},true));
 $('#w-sill').onchange=ap(w=>{w.sill=Math.max(0,Math.min(200,+$('#w-sill').value||0));const WM=S.o.wallH||250;if(w.sill+w.hgt>WM)w.hgt=WM-w.sill;commit();renderDyn();});
 $('#w-h').onchange=ap(w=>{w.hgt=Math.max(30,Math.min((S.o.wallH||250)-w.sill,+$('#w-h').value||30));commit();renderDyn();});}
function bindInsp(){bindWin();bindMulti();
 const ap=fn=>()=>{const it=selItem();if(!it)return;fn(it);commit();render();};
 I.name.onchange=ap(it=>{it.name=I.name.value.slice(0,40)||it.name;if(it.shape==='text')it.w=Math.max(20,Math.round(it.name.length*it.d*.55));});
 $('#i-sw').onchange=ap(it=>it.sw=Math.min(20,Math.max(1,+$('#i-sw').value||3)));
 $('#i-fill').onchange=ap(it=>it.fill=$('#i-fill').checked);
 const mn=it=>it.kind==='led'?2:5;
 I.w.onchange=ap(it=>{it.w=Math.max(mn(it),+I.w.value||it.w);if(isRound(it))it.d=it.w;});
 I.d.onchange=ap(it=>{it.d=Math.max(mn(it),+I.d.value||it.d);if(isRound(it))it.w=it.d;});
 I.h.onchange=ap(it=>{it.h=Math.max(1,Math.min(400,+I.h.value||itemH(it)));});
 I.z.onchange=ap(it=>{it.z=Math.max(0,Math.min(400,+I.z.value||0));});
 I.x.onchange=ap(it=>it.x=+I.x.value);I.y.onchange=ap(it=>it.y=+I.y.value);
 I.r.onchange=ap(it=>it.rot=((+I.r.value%360)+360)%360);
 $('#i-hex').oninput=e=>{const h=normHex(e.target.value),it=selItem();e.target.style.borderColor=h?'':'var(--bad)';if(h&&it){it.color=h;renderDyn();}};
 $('#i-hex').onchange=e=>{const it=selItem(),h=normHex(e.target.value);if(h&&it)e.target.value=h;else if(it)e.target.value=it.color;e.target.style.borderColor='';commit();};
 $('#i-hex').onkeydown=e=>{if(e.key==='Enter')e.target.blur();};
 I.c.oninput=()=>{const it=selItem();if(it){it.color=I.c.value;renderDyn();}};I.c.onchange=()=>commit();
 $('#a-rl').onclick=()=>rotSel(-90);$('#a-rr').onclick=()=>rotSel(90);$('#a-dup').onclick=dupSel;$('#a-del').onclick=delSel;
 $('#a-lock').onclick=ap(it=>{it.locked=!it.locked;buildInspector();});
}
