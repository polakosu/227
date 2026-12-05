"use strict";
function buildStructure(){
 const{THREE,scene}=T3;if(T3.struct)for(const o of T3.struct){scene.remove(o);o.traverse(q=>{q.geometry&&q.geometry.dispose();});}
 const WH=S.o.wallH||250,g=new THREE.Group(),fl=new THREE.Group(),fx=new THREE.Group();
 const X0=-20,Y0=-177,X1=1000,Y1=577,W=X1-X0,H=Y1-Y0,m=new Uint8Array(W*H);
 const fill=(r,t)=>{for(let y=Math.max(r[1],Y0);y<Math.min(r[3],Y1);y++)for(let x=Math.max(r[0],X0);x<Math.min(r[2],X1);x++)m[(y-Y0)*W+(x-X0)]=t;};
 ROOMS.forEach(r=>r.rects.forEach(q=>fill(q,1)));DOORS.forEach(d=>fill(d.op,2));S.windows.forEach((w,i)=>fill([w.x0,w.y0<=-160?Y0:w.y0,w.x1,w.y1],10+i));
 CLOSETS.forEach((c,i)=>{const g=wgeom(i);
  const r=[c[0]+2,c[1]+2,c[2]-2,c[3]-2];
  if(g.sd==='S')r[3]=c[3];else if(g.sd==='N')r[1]=c[1];else if(g.sd==='E')r[2]=c[2];else r[0]=c[0];
  fill(r,1);
  if(g.dist>0){const xs=[g.ax+g.ux*2,g.ax+g.ux*(g.len-2)],ys=[g.ay+g.uy*2,g.ay+g.uy*(g.len-2)];
   const x0=Math.min(...xs)+(g.ux?0:0),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
   if(g.nx!==0){fill([g.nx>0?g.ax:g.ax-g.dist,Math.min(g.ay,g.ay+g.uy*g.len)+2,g.nx>0?g.ax+g.dist:g.ax,Math.max(g.ay,g.ay+g.uy*g.len)-2],1);}
   else{fill([Math.min(g.ax,g.ax+g.ux*g.len)+2,g.ny>0?g.ay:g.ay-g.dist,Math.max(g.ax,g.ax+g.ux*g.len)-2,g.ny>0?g.ay+g.dist:g.ay],1);}}});
 for(let y=Y0;y<-167;y++)for(let x=X0;x<340;x++){const i=(y-Y0)*W+(x-X0);if(m[i]===0)m[i]=4;}
 const done=[];let act=new Map();
 for(let y=0;y<H;y++){const nxt=new Map();let x=0;
  while(x<W){const t=m[y*W+x];let e=x+1;while(e<W&&m[y*W+e]===t)e++;
   if(t!==1){const key=t+':'+x+':'+e,b=act.get(key);if(b){b.y1=y+1;nxt.set(key,b);act.delete(key);}else nxt.set(key,{t,x0:x,x1:e,y0:y,y1:y+1});}
   x=e;}
  for(const b of act.values())done.push(b);act=nxt;}
 for(const b of act.values())done.push(b);
 const wm=new THREE.MeshStandardMaterial({color:0xece9e2,roughness:.95}),gm=new THREE.MeshStandardMaterial({color:0x9fd0ee,transparent:true,opacity:.3,roughness:.1});
 const bx=(b,a,z,mat,wid)=>{const w=b.x1-b.x0,d=b.y1-b.y0,me=new THREE.Mesh(new THREE.BoxGeometry(w,z-a,d),mat);me.position.set(X0+b.x0+w/2,(a+z)/2,Y0+b.y0+d/2);me.castShadow=mat===wm;me.receiveShadow=true;if(wid)me.userData.win=wid;g.add(me);};
 for(const b of done){if(b.t===0)bx(b,0,WH,wm);else if(b.t===4)bx(b,0,110,wm);else if(b.t===2)bx(b,Math.min(205,WH-5),WH,wm);else if(b.t>=10){const w=S.windows[b.t-10],top=Math.min(WH,w.sill+w.hgt);if(w.sill>0)bx(b,0,Math.min(w.sill,WH),wm);if(top<WH)bx(b,top,WH,wm);bx(b,w.sill,top,gm,w.id);}}
 const floor=(q,c)=>{const w=q[2]-q[0],d=q[3]-q[1],me=new THREE.Mesh(new THREE.BoxGeometry(w,2,d),new THREE.MeshStandardMaterial({color:c,roughness:.9}));me.position.set(q[0]+w/2,-1,q[1]+d/2);me.receiveShadow=true;fl.add(me);};
 ROOMS.forEach(r=>r.rects.forEach(q=>floor(q,ROOMCOL[r.id])));DOORS.forEach(d=>floor(d.op,'#bfa07a'));
 const fb=(f,h,c,y0=0)=>{const w=f.x1-f.x0,d=f.y1-f.y0,me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c,roughness:.7}));me.position.set(f.x0+w/2,y0+h/2,f.y0+d/2);me.castShadow=me.receiveShadow=true;fx.add(me);return me;};
 fb({x0:2,y0:507,x1:292,y1:567},86,0xd8d3c6);fb({x0:2,y0:507,x1:292,y1:567},4,0x6b6f76,86);
 fb({x0:232,y0:512,x1:288,y1:562},.8,0x222831,90);fb({x0:77,y0:521,x1:183,y1:551},.8,0x9aa3ad,90);
 fb(FIXED[1],55,0xf4f8fa);fb({x0:780,y0:505,x1:934,y1:559},1,0xaed6ea,55);
 fb(FIXED[2],40,0xf4f8fa);fb(FIXED[3],85,0xe6e9ed);
 doors3D(THREE,g);
 T3.wards=[];
 CLOSETS.forEach((c,i)=>{
  const gm=wgeom(i),sw=wswing(i)==='out'?1:-1,W=gm.len,Dp=gm.dep+gm.dist,doorH=WH-4,zc=-Dp/2;
  const wg=new THREE.Group();wg.position.set(gm.ax+gm.nx*gm.dist,0,gm.ay+gm.ny*gm.dist);wg.rotation.y=-Math.atan2(gm.uy,gm.ux);g.add(wg);
  const mt=col=>new THREE.MeshStandardMaterial({color:col,roughness:.8});
  const add=(x,y,z,w,h,d,col)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt(col));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;wg.add(m);return m;};
  const cx0=Math.min(c[0]+2,c[0]),cav=[c[0]+2,c[1]+2,c[2]-2,c[3]-2];
  if(gm.sd==='S')cav[3]=c[3]+gm.dist;else if(gm.sd==='N')cav[1]=c[1]-gm.dist;else if(gm.sd==='E')cav[2]=c[2]+gm.dist;else cav[0]=c[0]-gm.dist;
  floor(cav,'#d9d4c8');
  {const pm=0xece9e2,tt=2;add(tt/2,0,zc,tt,WH,Dp,pm);add(W-tt/2,0,zc,tt,WH,Dp,pm);add(W/2,0,-Dp+tt/2,W,WH,tt,pm);add(W/2,WH-tt,zc,W,tt,Dp,pm);}
  for(const lx of[12,W-12])for(const hz of[50,95,140,185,225])if(hz<WH-10)add(lx,hz,zc,24,2,Dp-8,0xe6e1d6);
  const ry=Math.min(195,WH-40),rail=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,W-30,10),mt(0x888c94));rail.rotation.z=Math.PI/2;rail.position.set(W/2,ry,zc);wg.add(rail);
  const cl=[0x3b4a78,0xb8b2a4,0x2a2d36,0x7a5a46,0x6f86b8,0xd8d3c6];
  for(let k=0;k<6;k++)add(15+k*(W-30)/6+3,ry-62,zc,2.4,60,Math.min(30,Dp-20),cl[k%cl.length]);
  const open=(S.o.wOpen||[])[i]!==false,ang=100*Math.PI/180;
  const mk2=(hx,dir)=>{const pv=new THREE.Group();pv.position.set(hx,0,0);const lw=W/2-.5;
   const m=new THREE.Mesh(new THREE.BoxGeometry(lw,doorH,2),mt(0xf2efe8));m.position.set(dir*lw/2,doorH/2+2,0);m.userData.ward=i;m.castShadow=m.receiveShadow=true;pv.add(m);
   const hd=new THREE.Mesh(new THREE.BoxGeometry(1.5,16,1.5),mt(0x2a2d36));hd.position.set(dir*(lw-4),100,1.8);hd.userData.ward=i;pv.add(hd);wg.add(pv);return pv;};
  const L=mk2(0,1),R=mk2(W,-1);T3.wards[i]={L,R,dz:sw,ang};
  L.rotation.y=open?-sw*ang:0;R.rotation.y=open?sw*ang:0;});
 // painted wall faces (thin planes on each face, cut around doors / windows / wardrobe doors)
 T3.paint={};
 const opn=[...DOORS.map(d=>d.op),...S.windows.map(w=>[w.x0,w.y0<=-160?-177:w.y0,w.x1,w.y1])];
 CLOSETS.forEach((c,i)=>{const q=wgeom(i),e=q.dist+2,xs=[q.ax,q.ax+q.ux*q.len,q.ax+q.nx*e,q.ax+q.ux*q.len+q.nx*e],ys=[q.ay,q.ay+q.uy*q.len,q.ay+q.ny*e,q.ay+q.uy*q.len+q.ny*e];opn.push([Math.min(...xs)-1,Math.min(...ys)-1,Math.max(...xs)+1,Math.max(...ys)+1]);});
 for(const f of ALLFACES){
  const hz=f.y1===f.y2,lo=hz?Math.min(f.x1,f.x2):Math.min(f.y1,f.y2),hi=hz?Math.max(f.x1,f.x2):Math.max(f.y1,f.y2),lc=hz?f.y1:f.x1,cuts=[];
  for(const r of opn){if(!(hz?(lc>=r[1]-1&&lc<=r[3]+1):(lc>=r[0]-1&&lc<=r[2]+1)))continue;const a=Math.max(lo,hz?r[0]:r[1]),b=Math.min(hi,hz?r[2]:r[3]);if(b>a)cuts.push([a,b]);}
  cuts.sort((p,q)=>p[0]-q[0]);let pos=lo;const segs=[];for(const c of cuts){if(c[0]>pos)segs.push([pos,c[0]]);pos=Math.max(pos,c[1]);}if(pos<hi)segs.push([pos,hi]);
  const mat=new THREE.MeshStandardMaterial({color:wcol(f.id),roughness:.9}),hh=f.h||WH;T3.paint[f.id]=[];
  for(const[a,b]of segs){const len=b-a,m=new THREE.Mesh(new THREE.BoxGeometry(hz?len:.6,hh,hz?.6:len),mat);
   m.position.set(hz?(a+b)/2:lc+f.nx*.35,hh/2,hz?lc+f.ny*.35:(a+b)/2);m.userData.face=f.id;m.receiveShadow=true;g.add(m);T3.paint[f.id].push(m);}}
 scene.add(g,fl,fx);T3.walls=g;T3.struct=[g,fl,fx];if(T3.walk)buildRoof();}
function setWard(i,open){const w=T3.wards&&T3.wards[i];if(!w)return;(S.o.wOpen=S.o.wOpen||[true,true,true])[i]=open;w.L.rotation.y=open?-w.dz*w.ang:0;w.R.rotation.y=open?w.dz*w.ang:0;save();}
function setAllWards(open){CLOSETS.forEach((c,i)=>setWard(i,open));}
