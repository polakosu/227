"use strict";
function applyWalls(){const v=+$('#v3-walls').value;T3.walls.visible=v>0;T3.walls.scale.y=v||1;}
function updateHL(){
 const{THREE,scene}=T3;(T3.hls||[]).forEach(h=>{scene.remove(h);h.geometry.dispose();});T3.hls=[];
 for(const it of targets()){const o=T3.gid&&T3.gid[it.id];if(o)T3.hls.push(new THREE.BoxHelper(o,0x2563eb));}
 if(S.selWin){const w=selWin();if(w)T3.hls.push(new THREE.Box3Helper(new THREE.Box3(new THREE.Vector3(w.x0,w.sill,w.y0),new THREE.Vector3(w.x1,Math.min(S.o.wallH||250,w.sill+w.hgt),w.y1)),0x2563eb));}
 T3.hls.forEach(h=>scene.add(h));}
function sync3D(){
 if(!on3||!T3||T3.drag)return;
 if(T3.sdirty){buildStructure();applyWalls();T3.sdirty=false;}
 rebuildFurn();updateHL();}
function add3D(key){
 const t=T3.controls.target;let x=Math.round(t.x),y=Math.round(t.z);if(!walk(x,y,0)){x=200;y=200;}
 const it=mk(key,x,y,0);S.items.push(it);S.sel=it.id;S.selWin=null;buildInspector();commit();render();toast('Added — drag it in 3D or use the right panel');}
function bind3D(){
 const el=T3.renderer.domElement,THREE=T3.THREE,ray=new THREE.Raycaster(),v2=new THREE.Vector2(),pt=new THREE.Vector3();
 const setRay=e=>{const r=el.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(v2,T3.camera);};
 const pick=e=>{setRay(e);const hits=ray.intersectObjects([T3.furn,T3.walls],true);if(!hits.length)return null;
  let o=hits[0].object;while(o){if(o.userData){if(o.userData.door!==undefined)return{door:o.userData.door};if(o.userData.ward!==undefined)return{ward:o.userData.ward};if(o.userData.face)return{face:o.userData.face};if(o.userData.id||o.userData.win)return{id:o.userData.id,win:o.userData.win};}o=o.parent;}return null;};
 const planeAt=(e,y)=>{setRay(e);return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-y),pt);};
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||T3.walk)return;
  const p=pick(e);T3.down={x:e.clientX,y:e.clientY,hit:!!p,ward:p&&p.ward,door:p&&p.door,face:p&&p.face};
  if(p&&p.id){
   if(e.ctrlKey||e.metaKey){toggleSel(p.id);return;}
   const grp=group(),prim=grp.find(x=>x.id===p.id);
   if(grp.length>1&&prim){if(!planeAt(e,itemZ(prim)))return;T3.drag={it:prim,mode:e.shiftKey?'gelev':'gmove',p0:[pt.x,pt.z],sx:prim.x,sy:prim.y,y0:e.clientY,z0:itemZ(prim),grp:grp.filter(x=>!x.locked).map(x=>({it:x,x:x.x,y:x.y,z:itemZ(x)}))};snapSkip=new Set(grp);T3.controls.enabled=false;try{el.setPointerCapture(e.pointerId);}catch(_){}return;}
   if(S.sel!==p.id)select(p.id);
   const it=selItem();if(!it||it.locked)return;
   if(!planeAt(e,itemZ(it)))return;
   T3.drag={it,off:[it.x-pt.x,it.y-pt.z],mode:e.shiftKey?'elev':'move',y0:e.clientY,z0:itemZ(it)};
   T3.controls.enabled=false;try{el.setPointerCapture(e.pointerId);}catch(_){}
  }else if(p&&p.win){selectWin(p.win);}
 },{capture:true});
 el.addEventListener('pointermove',e=>{
  const d=T3.drag;if(!d)return;const it=d.it,g=T3.gid[it.id];
  if(d.mode==='gelev'){const per=2*T3.camera.position.distanceTo(T3.controls.target)*Math.tan(rad(T3.camera.fov/2))/el.clientHeight;
   const zs=d.grp.map(q=>q.z);let dz=Math.round((d.y0-e.clientY)*per);dz=Math.max(-Math.min(...zs),Math.min(400-Math.max(...zs),dz));
   for(const q of d.grp){q.it.z=q.z+dz;const gg=T3.gid[q.it.id];if(gg)gg.position.set(q.it.x,itemZ(q.it),q.it.y);}
   (T3.hls||[]).forEach(h=>h.update&&h.update());renderDyn();return;}
  if(d.mode==='gmove'){if(planeAt(e,d.z0)){const[nx,ny]=snapMove(d.it,d.sx+pt.x-d.p0[0],d.sy+pt.z-d.p0[1],e.altKey),dx=nx-d.sx,dy=ny-d.sy;for(const q of d.grp){q.it.x=r1(q.x+dx);q.it.y=r1(q.y+dy);const gg=T3.gid[q.it.id];if(gg)gg.position.set(q.it.x,itemZ(q.it),q.it.y);}}
   (T3.hls||[]).forEach(h=>h.update&&h.update());renderDyn();return;}
  if(d.mode==='elev'){const per=2*T3.camera.position.distanceTo(T3.controls.target)*Math.tan(rad(T3.camera.fov/2))/el.clientHeight;
   it.z=Math.max(0,Math.min(400,Math.round(d.z0+(d.y0-e.clientY)*per)));}
  else if(planeAt(e,d.z0)){const[x,y]=snapMove(it,pt.x+d.off[0],pt.z+d.off[1],e.altKey);it.x=r1(x);it.y=r1(y);}
  if(g){g.position.set(it.x,itemZ(it),it.y);}
  (T3.hls||[]).forEach(h=>h.update&&h.update());
  renderDyn();
 });
 const up=e=>{
  if(T3.walk)return;
  if(T3.drag){snapSkip=null;T3.drag=null;T3.controls.enabled=true;commit();sync3D();return;}
  const dn=T3.down;T3.down=null;
  if(dn&&dn.face&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<4){selectFace(dn.face);return;}
  if(dn&&dn.door!==undefined&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<4){toggleDoor(dn.door);return;}
  if(dn&&dn.ward!==undefined&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<4){setWard(dn.ward,!((S.o.wOpen||[])[dn.ward]!==false));return;}
  if(dn&&!dn.hit&&Math.hypot(e.clientX-dn.x,e.clientY-dn.y)<4&&(S.sel||S.selWin))select(null);};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
