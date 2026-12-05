"use strict";
function rebuildFurn(){
 const{THREE,scene}=T3;if(T3.furn){scene.remove(T3.furn);T3.furn.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose&&o.material.dispose();});}
 const root=new THREE.Group();T3.gid={};
 for(const it of S.items){
  const g=new THREE.Group(),w=it.w,d=it.d,k=it.key;
  if(it.kind==='draw'){
   const c=Math.cos(rad(it.rot)),s=Math.sin(rad(it.rot));let L=[];
   if(it.shape==='rect')L=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2],[-w/2,-d/2]];
   else if(it.shape==='ellipse')for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;L.push([Math.cos(a)*w/2,Math.sin(a)*d/2]);}
   else if(it.pts)L=it.pts.map(p=>[p[0]*w,p[1]*d]);
   if(L.length>1){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints(L.map(p=>new THREE.Vector3(it.x+p[0]*c-p[1]*s,2,it.y+p[0]*s+p[1]*c))),new THREE.LineBasicMaterial({color:it.color}));root.add(ln);}
   continue;}
  const col=new THREE.Color(it.color),dk=col.clone().multiplyScalar(.78);
  const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.75});
  const add=(bw,h,bd,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(bw,h,bd),mat(c||col));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;g.add(m);};
  const cyl=(r,h,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,32),mat(c||col));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;g.add(m);};
  const h=defH(it);
  // ---- little props for shelves (books, figurines, plants), seeded per piece so they stay put ----
  const rnd=(()=>{let s=(it.id*7919+104729)%2147483647||1;return()=>(s=s*48271%2147483647)/2147483647;})();
  const BPAL=['#a33a3a','#2f4b7c','#3f7d58','#c9a227','#6b3fa0','#d9d2c0','#2a2d36','#c4673d','#4b8fa8','#8a5a44'],pk=a=>a[Math.floor(rnd()*a.length)];
  const addR=(bw,bh,bd,x,y,z,c,rz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),mat(c));m.position.set(x,y+bh/2,z);m.rotation.z=rz||0;m.castShadow=m.receiveShadow=true;g.add(m);};
  const sph=(r,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),mat(c));m.position.set(x,y+r,z);m.castShadow=m.receiveShadow=true;g.add(m);};
  const figure=(x,y,z,s)=>{const c=pk(['#e8c27a','#b0b7c3','#c9573f','#6fa58a','#e9e4d8','#7a8fd1']);cyl(3*s,1.4*s,x,y,z,'#5b4a3a');cyl(2*s,6*s,x,y+1.4*s,z,c);sph(2*s,x,y+7.4*s,z,c);};
  const plant=(x,y,z,s)=>{cyl(3*s,4.5*s,x,y,z,'#b8664a');sph(4.2*s,x,y+4*s,z,'#4f8a4b');sph(3*s,x+2*s,y+7.5*s,z,'#5ea05a');};
  const books=(cx,y,cz,cw,ch,cd)=>{let x=cx-cw/2+1.2;const end=cx+cw/2-1.2,n=Math.max(3,Math.floor(cw/2.7*(.4+rnd()*.5)));
   for(let i=0;i<n;i++){const bw=1.5+rnd()*2.3,bh=Math.max(4,Math.min(ch-1.5,ch*(.5+rnd()*.42))),bd=Math.max(4,Math.min(cd-3,cd*(.55+rnd()*.3)));
    if(x+bw>end)break;add(bw,bh,bd,x+bw/2,y,cz,pk(BPAL));x+=bw+.12;}
   if(rnd()<.45&&x+4<end){const bh=Math.min(ch-2,ch*.7);addR(2.2,bh,Math.min(cd-3,cd*.6),x+2.2,y,cz,pk(BPAL),-.22);x+=4;}return x;};
  const stack=(cx,y,cz,cw,cd)=>{const n=2+Math.floor(rnd()*3);let yy=y;for(let i=0;i<n;i++){const bw=Math.min(cw-2,14-i*1.5+rnd()*3),bd=Math.min(cd-3,10-i+rnd()*2);add(bw,2.2,bd,cx+(rnd()-.5)*1.5,yy,cz,pk(BPAL));yy+=2.2;}return yy;};
  const fillCell=(cx,y,cz,cw,ch,cd,bookish)=>{const r=rnd();
   if(ch<7||cw<5)return;
   if(r<(bookish?.7:.42)){const xe=books(cx,y,cz,cw,ch,cd);if(cw-(xe-(cx-cw/2))>14&&ch>10&&rnd()<.55)figure(cx+cw/2-6,y,cz,.9);}
   else if(r<(bookish?.82:.6)&&ch>12){const top=stack(cx-cw*.12,y,cz,cw*.6,cd);if(top+8<y+ch)figure(cx+cw*.28,y,cz,1);else figure(cx+cw*.3,y,cz,.9);}
   else if(r<.8&&ch>10){figure(cx-cw*.18,y,cz,1);if(cw>20&&rnd()<.6)figure(cx+cw*.2,y,cz,.85);}
   else if(r<.9&&ch>12)plant(cx,y,cz,Math.min(1,ch/16));};
  if(it.kind==='sofa'){const aw=Math.min(w*.1,18);add(w,38,d,0,0,0,dk);add(w-2*aw,16,d*.76,0,38,d*.12);add(w,h-38,d*.24,0,38,-d/2+d*.12);add(aw,h-48,d*.76,-w/2+aw/2,38,d*.12,dk);add(aw,h-48,d*.76,w/2-aw/2,38,d*.12,dk);}
  else if(it.kind==='chair'&&(k==='ochair'||k==='gchair')){
   const blk=new THREE.Color(0x15161a),hi=col.clone().multiplyScalar(1.5),R=Math.min(w,d)/2-3;
   const bx2=(grp,x,y,z,bw,bh,bd,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),mat(c));m.position.set(x,y+bh/2,z);m.castShadow=m.receiveShadow=true;grp.add(m);return m;};
   for(let i=0;i<5;i++){const a=i*72*Math.PI/180+Math.PI/10,arm=new THREE.Group();arm.rotation.y=-a;arm.position.y=0;g.add(arm);
    bx2(arm,R/2,5,0,R,3,5,blk);                                   // star leg
    const wh=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,3,14),mat(0x0b0b0d));wh.rotation.x=Math.PI/2;wh.position.set(R,3.2,0);wh.castShadow=true;arm.add(wh);} // wheel
   cyl(3,36,0,5,0,0x8d97a6);                                         // gas lift
   bx2(g,0,40,2,w*.78,9,d*.78,col);                                  // seat
   for(const sx of[-1,1])bx2(g,sx*(w*.39-2),47,2,5,6,d*.74,hi);      // seat bolsters
   const bh=h-52,bg=new THREE.Group();bg.position.set(0,49,-d*.39+1);bg.rotation.x=-.12;g.add(bg);
   bx2(bg,0,0,0,w*.78,bh,8,col);                                     // backrest
   for(const sx of[-1,1])bx2(bg,sx*(w*.39-3),bh*.12,3,6,bh*.62,6,hi); // side wings
   bx2(bg,0,bh*.18,4.4,5,bh*.6,1.2,hi);                              // centre stripe
   bx2(bg,0,bh-14,5,w*.42,14,6,blk);                                 // headrest pillow
   for(const sx of[-1,1]){const ax=sx*(w*.39+3);bx2(g,ax,49,2,4,22,5,blk);bx2(g,ax,71,3,7,3.5,d*.42,blk);}  // armrests
  }
  else if(it.kind==='chair'){add(w,6,d,0,(k==='ochair'||k==='gchair')?44:42,0);add(w,h-48,4,0,48,-d/2+2,dk);if(k==='ochair'||k==='gchair')cyl(3,40,0,4,0,dk);else for(const sx of[-1,1])for(const sz of[-1,1])add(4,42,4,sx*(w/2-3),0,sz*(d/2-3),dk);}
  else if(it.kind==='bed'){add(w,24,d,0,0,0,dk);add(w-4,22,d-4,0,24,2,0xf1efe9);add(w,60,6,0,0,-d/2+3,dk);const pw=w>=120?w/2-8:w-14;for(const px of(w>=120?[-w/4,w/4]:[0]))add(pw,10,32,px,46,-d/2+26,0xffffff);add(w-4,3,d*.62,0,46,d*.17,col);}
  else if(it.key==='rugR')cyl(w/2,1.6,0,0,0);
  else if(it.kind==='round'){if(k==='lamp'){cyl(w*.3,3,0,0,0,dk);cyl(1.5,125,0,3,0,dk);const sh=new THREE.Mesh(new THREE.CylinderGeometry(w*.3,w*.5,28,24,1,true),new THREE.MeshStandardMaterial({color:0xf6e6b0,emissive:0xf0d078,emissiveIntensity:.5,side:THREE.DoubleSide}));sh.position.y=140;g.add(sh);}else if(k==='plant'){cyl(w*.35,28,0,0,0,0x8a5a3c);const m=new THREE.Mesh(new THREE.SphereGeometry(w*.55,16,12),mat(0x5da05a));m.position.y=60;m.castShadow=true;g.add(m);}else if(k==='stool'){cyl(w/2,5,0,h-5,0);cyl(2.5,h-5,0,0,0,dk);}else{cyl(w/2,4,0,h-4,0);cyl(6,h-4,0,0,0,dk);}}
  else if(k==='rug')add(w,1.6,d,0,0,0);
  else if(/^dt|^coffee|^desk$|^gdesk$/.test(k)){add(w,4,d,0,h-4,0);for(const sx of[-1,1])for(const sz of[-1,1])add(5,h-4,5,sx*(w/2-6),0,sz*(d/2-6),dk);}
  else if(/^bed|^night$/.test(k)||/^ward|^dress$|^side$|^tv$/.test(k)){add(w,h,d,0,0,0);add(w-2,.8,d*.02,0,h*.5,d/2,dk);}
  else if(it.kind==='arclamp'){const r=Math.min(d/2,22),bx=-w/2+r,sx=w/2-d/2,blk=new THREE.Color(0x15151a);cyl(r,3,bx,0,0,blk);
   const cv=new THREE.CatmullRomCurve3([[bx,3,0],[bx+2,h*.5,0],[bx+(sx-bx)*.2,h*.9,0],[bx+(sx-bx)*.55,h*1.0,0],[sx,h*.93,0]].map(p=>new THREE.Vector3(...p)));
   const tb=new THREE.Mesh(new THREE.TubeGeometry(cv,48,1,8,false),mat(blk));tb.castShadow=true;g.add(tb);
   cyl(1,10,sx,h*.93-8,0,blk);const sh=new THREE.Mesh(new THREE.CylinderGeometry(d/2,d/2,28,32),new THREE.MeshStandardMaterial({color:0xf6ecd0,emissive:0xffd9a0,emissiveIntensity:1.1}));sh.position.set(sx,h*.93-22,0);g.add(sh);}
  else if(['monitor','kbd','mouse','mat','hset','ctrl','console','spk','sbar','mic','dlamp','laptop','webc'].includes(it.kind)){
   const blk=new THREE.Color(0x15161a),em=(c,i)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i}),at=(geo,mt,x,y,z)=>{const q=new THREE.Mesh(geo,mt);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;g.add(q);return q;};
   const B=(bw,bh,bd,x,y,z,c)=>add(bw,bh,bd,x,y,z,c);
   switch(it.kind){
    case'monitor':{const ph=h*.62,py=h-ph,pz=-d*.25;B(w*.32,1.5,d*.75,0,0,pz,blk);B(5,py-1.5,3.5,0,1.5,pz-1,blk);B(w,ph,2.6,0,py,pz,blk);
     at(new THREE.BoxGeometry(w-2.4,ph-2.4,.3),new THREE.MeshStandardMaterial({color:0x0b1020,emissive:0x2c6bd6,emissiveIntensity:.85}),0,py+ph/2,pz+1.4);break;}
    case'kbd':{B(w,2,d,0,0,0,blk);at(new THREE.BoxGeometry(w+1.2,.5,d+1.2),em(0x39b6ff,1.6),0,.2,0);
     const rows=5,cols=Math.max(6,Math.round(w/2.9));for(let r=0;r<rows;r++)for(let c2=0;c2<cols;c2++){const kw=(w-3)/cols-.5;B(kw,1.1,(d-3)/rows-.5,-w/2+1.5+(c2+.5)*(w-3)/cols,2,-d/2+1.5+(r+.5)*(d-3)/rows,0x2b2e37);}break;}
    case'mouse':{const m=at(new THREE.SphereGeometry(1,16,10),mat(col),0,0,0);m.scale.set(w/2,h,d/2);B(1.2,1.2,3,0,h*.75,-d*.18,0x39b6ff);break;}
    case'mat':B(w,h,d,0,0,0,col);break;
    case'hset':{cyl(6,1,0,0,0,blk);cyl(1,19,0,1,0,blk);at(new THREE.TorusGeometry(8,1.1,8,22,Math.PI),mat(col),0,17,0);
     for(const sx of[-1,1]){const cu=at(new THREE.CylinderGeometry(4.6,4.6,3.6,16),mat(blk),sx*8.2,16,0);cu.rotation.z=Math.PI/2;}break;}
    case'ctrl':{B(w*.8,3.2,d*.78,0,0,0,col);for(const sx of[-1,1])B(w*.2,4.6,d*.5,sx*w*.36,0,d*.18,col);
     for(const sx of[-1,1])cyl(1.3,1.4,sx*w*.16,3.2,d*.05,0x2a2d36);at(new THREE.BoxGeometry(w*.3,.4,.6),em(0x39b6ff,1.4),0,3.3,-d*.3);break;}
    case'console':{B(w*.5,h*.96,d*.94,0,h*.02,0,blk);for(const sx of[-1,1])B(w*.27,h,d,sx*w*.37,0,0,col);at(new THREE.BoxGeometry(w*.12,h*.7,.5),em(0x39b6ff,1.5),0,h*.15,d/2+.2);break;}
    case'spk':{B(w,h,d,0,0,0,col);const wf=at(new THREE.CylinderGeometry(w*.34,w*.34,1,20),mat(0x0b0b0d),0,h*.36,d/2+.2);wf.rotation.x=Math.PI/2;const tw=at(new THREE.CylinderGeometry(w*.12,w*.12,1,14),mat(0x0b0b0d),0,h*.8,d/2+.2);tw.rotation.x=Math.PI/2;break;}
    case'sbar':B(w,h,d,0,0,0,col);B(w-2,h-1.5,.4,0,.7,d/2+.1,0x1c1d22);at(new THREE.BoxGeometry(2,.8,.4),em(0x39e0ff,1.8),w/2-4,h*.5,d/2+.3);break;
    case'mic':{const px=-w*.4,ex=px+w*.72;B(4,6,5,px,0,0,blk);cyl(.9,h-6,px,6,0,0x2a2d36);B(w*.72,1.4,1.4,(px+ex)/2,h-2,0,0x2a2d36);cyl(2.6,11,ex,h-14,0,col);cyl(5,.5,ex,h-5,0,0x2a2d36);break;}
    case'dlamp':{cyl(7,1.6,0,0,0,col);cyl(.8,h-14,0,1.6,0,0x2a2d36);const hd2=at(new THREE.CylinderGeometry(2.5,6,9,18),new THREE.MeshStandardMaterial({color:0xf3f0e8,emissive:0xffd98a,emissiveIntensity:.9}),0,h-9,5);hd2.rotation.x=.6;break;}
    case'laptop':{B(w,1.6,d,0,0,0,col);B(w*.84,.3,d*.38,0,1.6,d*.12,0x2b2d34);const sg=new THREE.Group();sg.position.set(0,1.6,-d/2);sg.rotation.x=-.27;g.add(sg);
     const q=new THREE.Mesh(new THREE.BoxGeometry(w,h-2.4,.8),mat(col));q.position.set(0,(h-2.4)/2,0);sg.add(q);
     const sc=new THREE.Mesh(new THREE.BoxGeometry(w-2.6,h-5,.3),new THREE.MeshStandardMaterial({color:0x0b1020,emissive:0x2c6bd6,emissiveIntensity:.8}));sc.position.set(0,(h-2.4)/2,.5);sg.add(sc);break;}
    case'webc':{B(w,2.4,2.8,0,0,0,blk);const ln2=at(new THREE.CylinderGeometry(1,1,1,12),mat(0x0b0b0d),0,1.6,1.6);ln2.rotation.x=Math.PI/2;break;}
   }
  }
  else if(it.kind==='screen'){
   const n=Math.max(2,Math.round(w/36.7)),pts=[];for(let i=0;i<=n;i++)pts.push([-w/2+i*w/n,i%2?d/2:-d/2]);
   const paper=new THREE.MeshStandardMaterial({color:0xfaf8f2,emissive:0xfff6e4,emissiveIntensity:.25,roughness:.9,transparent:true,opacity:.93});
   for(let i=0;i<n;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),pg=new THREE.Group();
    pg.position.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);pg.rotation.y=-Math.atan2(dz,dx);g.add(pg);
    const bx3=(bw,bh,bd,x,y,z,mt)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),mt);m.position.set(x,y+bh/2,z);m.castShadow=true;m.receiveShadow=true;pg.add(m);};
    const fm=mat(col);
    bx3(len,3,2.6,0,0,0,fm);bx3(len,3,2.6,0,h-3,0,fm);bx3(3,h,2.6,-len/2+1.5,0,0,fm);bx3(3,h,2.6,len/2-1.5,0,0,fm);   // frame
    bx3(len-4,h-6,.5,0,3,0,paper);                                                                                       // paper
    const rows=14,cols=6;for(let r=1;r<rows;r++)bx3(len-4,1.2,1.4,0,3+r*(h-6)/rows-.6,0,fm);                              // horizontal bars
    for(let c2=1;c2<cols;c2++)bx3(1.2,h-6,1.4,-len/2+2+c2*(len-4)/cols,3,0,fm);}                                          // vertical bars
  }
  else if(k==='shelf'){const t=2,n=5,iw=w-2*t,step=(h-t)/n;add(t,h,d,-w/2+t/2,0,0,dk);add(t,h,d,w/2-t/2,0,0,dk);add(w,h,1,0,0,-d/2+.5,dk);
   for(let i=0;i<=n;i++)add(iw,t,d-1,0,i*step,.5);
   for(let i=0;i<n;i++)fillCell(0,i*step+t,.5,iw,step-t,d-2,true);}
  else if(it.kind==='kallax'){const c=it.cols||2,r=it.rows||2,t=3.5;add(w,t,d,0,0,0);add(w,t,d,0,h-t,0);for(let i=0;i<=c;i++)add(t,h-2*t,d,-w/2+t/2+i*(w-t)/c,t,0);for(let i=1;i<r;i++)add(w-2*t,t,d,0,i*(h-t)/r,0);add(w,h,1.5,0,0,-d/2+.75,dk);for(let ci=0;ci<c;ci++)for(let ri=0;ri<r;ri++)fillCell(-w/2+t/2+(ci+.5)*(w-t)/c,ri*(h-t)/r+t,.5,(w-t)/c-t,(h-t)/r-t,d-3,false);}
  else if(it.kind==='bean'){const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,18),mat(col));m.scale.set(w/2,h*.5,d/2);m.position.y=h*.5;m.castShadow=m.receiveShadow=true;g.add(m);}
  else if(it.kind==='led'){const em=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.6});const m=new THREE.Mesh(new THREE.BoxGeometry(w,Math.max(h,1.5),Math.max(d,1.5)),em);m.position.y=h/2;g.add(m);const gl=new THREE.Mesh(new THREE.BoxGeometry(w+6,Math.max(h,1.5)+6,Math.max(d,1.5)+6),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false}));gl.position.y=h/2;g.add(gl);}
  else add(w,h,d,0,0,0);
  if(k==='wshelf'||k==='wshelfS'||k==='wshelfL'){fillCell(-w*.22,h,0,w*.5,18,d-5,true);if(w>60)fillCell(w*.28,h,0,w*.34,18,d-5,false);else figure(w*.3,h,0,.9);}
  else if(k==='side'){stack(-w*.3,h,0,24,d-8);figure(-w*.05,h,0,1.1);plant(w*.3,h,0,1.1);if(rnd()<.7)books(w*.42,h,0,16,20,d-10);}
  g.scale.y=itemH(it)/defH(it);
  g.userData.id=it.id;T3.gid[it.id]=g;g.position.set(it.x,itemZ(it),it.y);g.rotation.y=-rad(it.rot);root.add(g);}
 scene.add(root);T3.furn=root;}
