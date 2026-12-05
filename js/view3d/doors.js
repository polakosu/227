"use strict";
/* ============ 3D view (three.js, loaded on first use) ============ */
let T3=null,on3=false;
const HT={bean:60,beanL:70,wshelf:4,wshelfL:4,wshelfS:4,led:2,ledC:2,ledP:2,sofa3:85,sofa2:85,arm:85,coffee:45,coffeeR:45,tv:50,shelf:180,side:80,rug:2,dt140:75,dt180:75,dtR:75,chair:90,stool:65,isl:90,fridge:180,fridgeL:185,dish:85,wash:85,dryer:85,bed90:50,bed140:50,bed160:50,bed180:50,night:50,ward100:200,ward200:200,dress:90,crib:90,desk:75,ochair:95,plant:100,cust:80};
const ROOMCOL={liv:'#c8a574',ch1:'#c8a574',ch2:'#c8a574',hal:'#bfa07a',log:'#8f9a8e',wc:'#cbd9df',sdb:'#cbd9df'};
/* ============ doors: real leaves in 3D, click to open / close (2D knob, 3D leaf, or the bar menu) ============ */
const DOOR_ANG=88;
const dKey=d=>((typeof CUR!=='undefined')?CUR+':':'')+(d.g||d.n);
const doorIsOpen=d=>!!(S.o.dOpen&&S.o.dOpen[dKey(d)]);
const doorLeaf=d=>d.r>1||d.slide;
function doorTip(d,open){ // free end of the leaf in plan
 if(d.slide)return[open?d.op[0]-(d.op[2]-d.op[0])/2:(d.op[0]+d.op[2])/2,d.hy];
 const a=(d.a0+(open?d.sg*(d.oa||DOOR_ANG):0))*Math.PI/180;return[d.hx+d.r*Math.cos(a),d.hy+d.r*Math.sin(a)];}
function updDoors3D(){if(typeof T3==='undefined'||!T3||!T3.doors)return;
 T3.doors.forEach(o=>{if(!o)return;const d=o.d,open=doorIsOpen(d);
  if(d.slide)o.pv.position.x=d.hx-(open?o.len:0);else o.pv.rotation.y=-(d.a0+(open?d.sg*(d.oa||DOOR_ANG):0))*Math.PI/180;});}
function afterDoorChange(){save();renderPlan();updDoors3D();if(typeof renderDyn==='function')renderDyn();}
function toggleDoor(i){const d=DOORS[i];if(!d)return;const o=!doorIsOpen(d);
 DOORS.forEach(q=>{if(dKey(q)===dKey(d))(S.o.dOpen=S.o.dOpen||{})[dKey(q)]=o;});afterDoorChange();toast(o?'Door open':'Door closed');}
function setAllDoors(open){DOORS.forEach(q=>{(S.o.dOpen=S.o.dOpen||{})[dKey(q)]=open;});afterDoorChange();}
function doors3D(THREE,grp){
 T3.doors=[];const WH=S.o.wallH||250,dh=Math.min(205,WH-5);
 DOORS.forEach((d,i)=>{if(!doorLeaf(d))return;
  const len=d.slide?(d.op[2]-d.op[0]):d.r,glass=!!d.glass;
  const pv=new THREE.Group();pv.position.set(d.hx,0,d.hy);
  const m=new THREE.MeshStandardMaterial(glass?{color:0x9fd0ee,transparent:true,opacity:.38,roughness:.1}:{color:0xf2efe8,roughness:.8});
  const lf=new THREE.Mesh(new THREE.BoxGeometry(len-1,dh,3.6),m);lf.position.set(len/2,dh/2+1,0);lf.castShadow=!glass;lf.receiveShadow=true;lf.userData.door=i;pv.add(lf);
  const fm=new THREE.MeshStandardMaterial({color:glass?0xd8dde2:0xdcd8cf,roughness:.7});
  for(const[bx,by,bw,bh]of[[len/2,dh,len,3],[len/2,2,len,3]]){const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,4.4),fm);b.position.set(bx,by,0);b.userData.door=i;pv.add(b);}
  const hd=new THREE.Mesh(new THREE.BoxGeometry(10,2.2,6),new THREE.MeshStandardMaterial({color:0x2a2d36}));hd.position.set(len-9,100,0);hd.userData.door=i;pv.add(hd);
  grp.add(pv);T3.doors[i]={pv,d,len};});
 updDoors3D();}
