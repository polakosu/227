"use strict";
/* ---- walking: closed doors block you, E opens / closes the nearest one ---- */
function doorSeg(d){return d.slide?[[d.hx,d.hy],[d.hx+(d.op[2]-d.op[0]),d.hy]]:[[d.hx,d.hy],doorTip(d,false)];}
function distSeg(px,py,s){const ax=s[0][0],ay=s[0][1],dx=s[1][0]-ax,dy=s[1][1]-ay,l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l2));return Math.hypot(px-(ax+dx*t),py-(ay+dy*t));}
function doorBlocks(px,py){for(const d of DOORS){if(!doorLeaf(d)||doorIsOpen(d))continue;if(distSeg(px,py,doorSeg(d))<16)return true;}return false;}
function toggleNearestDoor(w){let best=null,bd=160;
 DOORS.forEach((d,i)=>{if(!doorLeaf(d))return;const k=Math.min(distSeg(w.x,w.y,doorSeg(d)),distSeg(w.x,w.y,[[d.hx,d.hy],doorTip(d,true)]));if(k<bd){bd=k;best=i;}});
 if(best!==null)toggleDoor(best);else toast('No door within reach');}
/* ---- walk mode: first / third person, 1.70 m person, collides with walls and furniture ---- */
const WALK_R=18,EYE=160;
const inOps=(x,y)=>DOORS.some(d=>x>=d.op[0]&&x<=d.op[2]&&y>=d.op[1]&&y<=d.op[3]);
function walkBlocked(px,py){
 for(let k=0;k<8;k++){const a=k*Math.PI/4,x=px+Math.cos(a)*WALK_R,y=py+Math.sin(a)*WALK_R;if(!(walk(x,y,0)||inOps(x,y)))return true;}
 if(!(walk(px,py,0)||inOps(px,py)))return true;
 if(doorBlocks(px,py))return true;
 for(const f of FIX){if(f.nb)continue;const dx=px-Math.max(f.x0,Math.min(px,f.x1)),dy=py-Math.max(f.y0,Math.min(py,f.y1));if(dx*dx+dy*dy<WALK_R*WALK_R)return true;}
 for(const it of S.items){if(ghost(it)||itemZ(it)>=100||itemZ(it)+itemH(it)<8)continue;
  const[lx,ly]=toLocal(it,px,py),dx=lx-Math.max(-it.w/2,Math.min(lx,it.w/2)),dy=ly-Math.max(-it.d/2,Math.min(ly,it.d/2));if(dx*dx+dy*dy<WALK_R*WALK_R)return true;}
 return false;}
function roomAt(x,y){const r=ROOMS.find(r=>r.rects.some(q=>x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3]));return r?r.n:(inOps(x,y)?'Doorway':'—');}
function makeFigure(){
 const{THREE}=T3,g=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8});
 const box=(w,h,d,x,y,c)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));q.position.set(x,y,0);q.castShadow=true;g.add(q);};
 box(11,80,13,-7,40,0x2a2d36);box(11,80,13,7,40,0x2a2d36);          // legs
 box(40,60,20,0,110,0x3b5bb8);                                       // torso
 box(9,56,11,-25,112,0x3b5bb8);box(9,56,11,25,112,0x3b5bb8);        // arms
 const nk=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,9,12),m(0xe0b394));nk.position.y=144;g.add(nk);
 const hd=new THREE.Mesh(new THREE.SphereGeometry(11.5,18,14),m(0xe0b394));hd.position.y=158.5;hd.castShadow=true;g.add(hd);   // top of head = 170 cm
 return g;}
function enterWalk(){
 const{THREE,scene,camera,controls}=T3;
 let x=397,y=535;for(let r=0;r<120&&walkBlocked(x,y);r+=8){for(let a=0;a<12;a++){const px=397+Math.cos(a)*r,py=535+Math.sin(a)*r;if(!walkBlocked(px,py)){x=px;y=py;r=999;break;}}}
 const w=T3.walk={x,y,yaw:0,pitch:0,keys:new Set(),third:false,drag:false,last:performance.now(),n:0,
  saved:{pos:camera.position.clone(),target:controls.target.clone(),order:camera.rotation.order}};
 w.fig=makeFigure();w.fig.visible=false;scene.add(w.fig);
 controls.enabled=false;T3.walls.visible=true;T3.walls.scale.y=1;camera.rotation.order='YXZ';
 const el=T3.renderer.domElement;
 w.kd=e=>{if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault();
  if(e.code==='Escape'){exitWalk();return;}if(e.code==='KeyV'){w.third=!w.third;return;}if(e.code==='KeyE'){toggleNearestDoor(w);return;}w.keys.add(e.code);};
 w.ku=e=>w.keys.delete(e.code);
 w.mm=e=>{if(document.pointerLockElement===el||w.drag){w.yaw+=e.movementX*.0022;w.pitch=Math.max(-1.35,Math.min(1.35,w.pitch-e.movementY*.0022));}};
 w.pd=e=>{w.drag=true;try{el.requestPointerLock&&el.requestPointerLock();}catch(_){}};
 w.pu=()=>{w.drag=false;};
 addEventListener('keydown',w.kd);addEventListener('keyup',w.ku);addEventListener('mousemove',w.mm);el.addEventListener('pointerdown',w.pd);addEventListener('pointerup',w.pu);
  buildRoof();
 $('#v3-walk').textContent='■ Exit walk (Esc)';$('#v3-walk').classList.add('on');$('#v3-hud').hidden=false;
 for(const b of document.querySelectorAll('[data-cam]'))b.disabled=true;
 toast('Walking: click the view to capture the mouse');}
function exitWalk(){
 const w=T3&&T3.walk;if(!w)return;
 removeEventListener('keydown',w.kd);removeEventListener('keyup',w.ku);removeEventListener('mousemove',w.mm);removeEventListener('pointerup',w.pu);T3.renderer.domElement.removeEventListener('pointerdown',w.pd);
 if(document.pointerLockElement)document.exitPointerLock();
 T3.scene.remove(w.fig);T3.walk=null;clearRoof();
 T3.camera.rotation.order=w.saved.order;T3.camera.position.copy(w.saved.pos);T3.controls.target.copy(w.saved.target);T3.controls.enabled=true;T3.controls.update();applyWalls();
 $('#v3-walk').textContent='🚶 Walk (1.70 m)';$('#v3-walk').classList.remove('on');$('#v3-hud').hidden=true;
 for(const b of document.querySelectorAll('[data-cam]'))b.disabled=false;}
function walkStep(){
 const w=T3.walk,now=performance.now(),dt=Math.min(.05,(now-w.last)/1000);w.last=now;const k=w.keys,cam=T3.camera;
 w.yaw+=((k.has('ArrowRight')?1:0)-(k.has('ArrowLeft')?1:0))*1.8*dt;
 const mf=(k.has('KeyW')||k.has('ArrowUp')?1:0)-(k.has('KeyS')||k.has('ArrowDown')?1:0),mr=(k.has('KeyD')?1:0)-(k.has('KeyA')?1:0);
 const f=[Math.sin(w.yaw),-Math.cos(w.yaw)],r=[Math.cos(w.yaw),Math.sin(w.yaw)];
 if(mf||mr){const vx=f[0]*mf+r[0]*mr,vy=f[1]*mf+r[1]*mr,l=Math.hypot(vx,vy),sp=((k.has('ShiftLeft')||k.has('ShiftRight'))?260:140)*dt/l;
  const nx=w.x+vx*sp,ny=w.y+vy*sp;if(!walkBlocked(nx,w.y))w.x=nx;if(!walkBlocked(w.x,ny))w.y=ny;}
 w.fig.position.set(w.x,0,w.y);w.fig.rotation.y=-w.yaw;
 if(!w.third){w.fig.visible=false;cam.position.set(w.x,EYE,w.y);cam.rotation.set(w.pitch,-w.yaw,0);}
 else{w.fig.visible=true;let d=170;while(d>20&&!(walk(w.x-f[0]*d,w.y-f[1]*d,0)||inOps(w.x-f[0]*d,w.y-f[1]*d)))d-=10;
  cam.position.set(w.x-f[0]*d,150+d*.35,w.y-f[1]*d);cam.lookAt(w.x,130,w.y);}
  updLamps(w.x,w.y);
 if(++w.n%8===0)$('#v3-hud').textContent='WASD move · mouse look (click to capture) · Shift run · E door · ←/→ turn · V first/third person · Esc exit   |   '+roomAt(w.x,w.y)+'  ('+Math.round(w.x)+', '+Math.round(w.y)+')  eye 160 cm · height 170 cm';}
