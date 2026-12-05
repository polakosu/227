"use strict";
$('#v3-walk').onclick=()=>{if(!T3||!on3)return;T3.walk?exitWalk():enterWalk();};
let rafId=0;
function tick3(){if(!on3)return;if(T3.walk)walkStep();else T3.controls.update();T3.renderer.render(T3.scene,T3.camera);rafId=requestAnimationFrame(tick3);}
async function toggle3D(){
 if(!on3){
  try{await ensure3D();}catch(e){console.error(e);toast('3D needs internet to load three.js (once)');return;}
  on3=true;$('#v3-wh').value=S.o.wallH||250;buildStructure();T3.sdirty=false;applyWalls();rebuildFurn();updateHL();$('#view3d').hidden=false;size3D();tick3();
 }else{if(T3&&T3.walk)exitWalk();on3=false;cancelAnimationFrame(rafId);$('#view3d').hidden=true;}
 $('#b-3d').textContent=on3?'◧ 2D plan':'🧊 3D view';$('#b-3d').classList.toggle('on',on3);}
$('#b-3d').onclick=toggle3D;
$('#cat-q').oninput=e=>{S.catq=e.target.value;buildCatalog();};
$('#catalog').addEventListener('toggle',e=>{const g=e.target.dataset&&e.target.dataset.g;if(!g||(S.catq||'').trim())return;let o={};try{o=JSON.parse(localStorage.getItem('fp-cat-open')||'{}');}catch(_){}o[g]=e.target.open;try{localStorage.setItem('fp-cat-open',JSON.stringify(o));}catch(_){}},true);
$('#v3-add').innerHTML+=CAT.map(([g,l])=>`<optgroup label="${g}">${l.map(a=>`<option value="${a[0]}">${a[1]}</option>`).join('')}</optgroup>`).join('');
$('#v3-add').onchange=e=>{if(e.target.value&&T3)add3D(e.target.value);e.target.value='';};
document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>setCam(b.dataset.cam));
$('#v3-wh').value=S.o.wallH||250;
$('#v3-wh').onchange=e=>{S.o.wallH=Math.max(100,Math.min(400,+e.target.value||250));e.target.value=S.o.wallH;save();if(T3){buildStructure();const v=+$('#v3-walls').value;T3.walls.visible=v>0;T3.walls.scale.y=v||1;}};
$('#v3-wards').onchange=e=>{if(T3)setAllWards(e.target.value==='1');};
$('#v3-doors').onchange=e=>{if(T3)setAllDoors(e.target.value==='1');};
$('#v3-walls').onchange=e=>{const v=+e.target.value;if(!T3)return;T3.walls.visible=v>0;T3.walls.scale.y=v||1;};
