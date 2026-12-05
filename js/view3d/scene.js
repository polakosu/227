"use strict";
async function ensure3D(){
 if(T3)return T3;
 const THREE=await import('three');const{OrbitControls}=await import('three/addons/controls/OrbitControls.js');
 const renderer=new THREE.WebGLRenderer({antialias:true});renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 $('#v3-canvas').appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xdfe6ee);
 const camera=new THREE.PerspectiveCamera(50,1,10,8000);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(490,0,195);
 const hemi=new THREE.HemisphereLight(0xffffff,0x8a97a6,1.0);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffffff,1.2);sun.position.set(900,1100,800);sun.target.position.set(490,0,195);scene.add(sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-800,right:800,top:800,bottom:-800,near:10,far:3500});sun.shadow.bias=-.0005;
 T3={THREE,renderer,scene,camera,controls,walls:null,furn:null,hemi,sun};
 buildStructure();bind3D();
 new ResizeObserver(size3D).observe($('#v3-canvas'));
 setCam('iso');
 return T3;}
function size3D(){if(!T3)return;const c=$('#v3-canvas'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;T3.renderer.setSize(w,h);T3.camera.aspect=w/h;T3.camera.updateProjectionMatrix();}
function setCam(n){if(!T3)return;const{camera:c,controls:k}=T3;
 const P={iso:[[490,950,1050],[490,0,195]],top:[[490,1500,200],[490,0,195]],walk:[[400,160,545],[300,120,250]]}[n];
 c.position.set(...P[0]);k.target.set(...P[1]);k.update();}
