"use strict";
/* ============ roof + ceiling lamps (walking mode only): sun comes through the windows, lamps light each room, everything casts shadows ============ */
function clearRoof(){
 if(typeof T3==='undefined'||!T3)return;
 if(T3.roof){T3.scene.remove(T3.roof);T3.roof.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose&&o.material.dispose();});T3.roof=null;}
 T3.lamps=[];if(T3.hemi)T3.hemi.intensity=1.0;if(T3.sun)T3.sun.intensity=1.2;}
function buildRoof(){
 const{THREE,scene}=T3;clearRoof();
 const WH=S.o.wallH||250,rect=(typeof LV_!=='undefined')?LV_.outer:[-20,-177,1000,577],holes=(typeof LV_!=='undefined'&&LV_.roofHole)||[];
 const g=new THREE.Group(),V=(x,y)=>new THREE.Vector2(x,y);
 const sh=new THREE.Shape([V(rect[0],rect[1]),V(rect[2],rect[1]),V(rect[2],rect[3]),V(rect[0],rect[3])]);
 for(const h of holes)sh.holes.push(new THREE.Path([V(h[0],h[1]),V(h[0],h[3]),V(h[2],h[3]),V(h[2],h[1])]));
 const geo=new THREE.ExtrudeGeometry(sh,{depth:14,bevelEnabled:false});geo.rotateX(Math.PI/2);
 const slab=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xf4f1ea,emissive:0x3a362f,roughness:.95,side:THREE.DoubleSide}));
 slab.position.y=WH+14;slab.castShadow=true;slab.receiveShadow=false;g.add(slab);
 const lampMat=new THREE.MeshStandardMaterial({color:0xfff3dc,emissive:0xfff0d0,emissiveIntensity:1.4});
 T3.lamps=[];
 for(const r of ROOMS){if(r.id==='ter'||r.id==='log')continue;
  const rs=r.rects.slice().sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1])),area=r.rects.reduce((s,q)=>s+(q[2]-q[0])*(q[3]-q[1]),0),spots=[rs[0]];
  if(area>200000&&rs[1])spots.push(rs[1]);
  for(const q of spots){const x=(q[0]+q[2])/2,z=(q[1]+q[3])/2;
   const L=new THREE.PointLight(0xffefd6,95000,0,2);L.position.set(x,WH-10,z);L.shadow.mapSize.set(1024,1024);L.shadow.bias=-.002;L.shadow.camera.near=8;L.shadow.camera.far=1100;g.add(L);
   const d=new THREE.Mesh(new THREE.CylinderGeometry(15,15,2.5,24),lampMat);d.position.set(x,WH-1.5,z);g.add(d);
   T3.lamps.push({L,x,z});}}
 scene.add(g);T3.roof=g;T3.hemi.intensity=.32;T3.sun.intensity=1.15;T3.lampKey='';
 updLamps(T3.walk?T3.walk.x:0,T3.walk?T3.walk.y:0,true);}
function updLamps(px,pz,force){ // exactly two lamps cast shadows (the nearest ones), so the shader never has to recompile
 if(!T3||!T3.lamps||!T3.lamps.length)return;
 const order=T3.lamps.map((l,i)=>[(l.x-px)**2+(l.z-pz)**2,i]).sort((a,b)=>a[0]-b[0]),key=order.slice(0,2).map(o=>o[1]).join(',');
 if(key===T3.lampKey&&!force)return;T3.lampKey=key;
 T3.lamps.forEach((l,i)=>{l.L.castShadow=order.slice(0,2).some(o=>o[1]===i);});}
