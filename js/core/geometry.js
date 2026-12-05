"use strict";
/* ============ geometry helpers ============ */
function corners(it){const c=Math.cos(rad(it.rot)),s=Math.sin(rad(it.rot)),hw=it.w/2,hd=it.d/2;return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([x,y])=>[it.x+x*c-y*s,it.y+x*s+y*c]);}
function aabb(it){const cs=corners(it),xs=cs.map(p=>p[0]),ys=cs.map(p=>p[1]);return{x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)};}
function toLocal(it,px,py){const c=Math.cos(rad(it.rot)),s=Math.sin(rad(it.rot)),dx=px-it.x,dy=py-it.y;return[dx*c+dy*s,-dx*s+dy*c];}
function inOBB(it,px,py){const[a,b]=toLocal(it,px,py);return Math.abs(a)<=it.w/2&&Math.abs(b)<=it.d/2;}
function obbOverlap(a,b){const A=corners(a),B=corners(b),ax=[];
 for(const P of[A,B])for(let i=0;i<2;i++){const dx=P[i+1][0]-P[i][0],dy=P[i+1][1]-P[i][1],l=Math.hypot(dx,dy)||1;ax.push([-dy/l,dx/l]);}
 for(const[x,y]of ax){let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
  for(const p of A){const v=p[0]*x+p[1]*y;a0=Math.min(a0,v);a1=Math.max(a1,v);}
  for(const p of B){const v=p[0]*x+p[1]*y;b0=Math.min(b0,v);b1=Math.max(b1,v);}
  if(Math.min(a1,b1)-Math.max(a0,b0)<=0.8)return false;}
 return true;}
const walk=(x,y,e=.6)=>WALK.some(r=>x>=r[0]-e&&x<=r[2]+e&&y>=r[1]-e&&y<=r[3]+e);
const rectItem=f=>({x:(f.x0+f.x1)/2,y:(f.y0+f.y1)/2,w:f.x1-f.x0,d:f.y1-f.y0,rot:0});
function inSector(dr,x,y){const dx=x-dr.hx,dy=y-dr.hy,r=Math.hypot(dx,dy);if(r>dr.r||r<.01)return false;
 const a=Math.atan2(dy,dx)*180/Math.PI;return((((a-dr.a0)*dr.sg)%360)+360)%360<=90;}
function perimeter(it,step=10){const cs=corners(it),pts=[];for(let i=0;i<4;i++){const a=cs[i],b=cs[(i+1)%4],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let j=0;j<n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}return pts;}
function warnings(it){
 const w={wall:false,over:[],doors:[]};
 if(it.kind==='draw')return w;
 w.wall=perimeter(it).some(p=>!walk(p[0],p[1]));
 if(ghost(it))return w;
 for(const f of FIX){if(f.n==='Closet')continue;if(obbOverlap(it,rectItem(f)))w.over.push(f.n);}
 for(const o of S.items){if(o===it||ghost(o)||!vOv(it,o))continue;
  if((it.kind==='chair'&&/table|desk/i.test(o.name))||(o.kind==='chair'&&/table|desk/i.test(it.name)))continue;
  if(obbOverlap(it,o))w.over.push(o.name);}
 const pts=[];const cs=Math.cos(rad(it.rot)),sn=Math.sin(rad(it.rot));
 for(let a=-it.w/2;a<=it.w/2+.1;a+=Math.max(6,it.w/12))for(let b=-it.d/2;b<=it.d/2+.1;b+=Math.max(6,it.d/12))pts.push([it.x+a*cs-b*sn,it.y+a*sn+b*cs]);
 if(itemZ(it)<205)for(const d of [...DOORS,...wdoors()])if(pts.some(p=>inSector(d,p[0],p[1])))w.doors.push(d.n);
 w.over=[...new Set(w.over)];
 return w;}
function clearance(it){
 const b=aabb(it),mx=(b.x0+b.x1)/2,my=(b.y0+b.y1)/2;
 const dirs=[['Left',-1,0,b.x0,my],['Right',1,0,b.x1,my],['Back/top',0,-1,mx,b.y0],['Front/bottom',0,1,mx,b.y1]];
 const others=S.items.filter(o=>o!==it&&!ghost(o)&&itemZ(o)<30);const out=[];
 for(const[n,dx,dy,sx,sy]of dirs){let d=0,hit='';
  for(;d<1000;d++){const x=sx+dx*(d+.5),y=sy+dy*(d+.5);
   if(!walk(x,y,0)){hit='wall';break;}
   if(FIX.some(f=>x>=f.x0&&x<=f.x1&&y>=f.y0&&y<=f.y1)){hit='fixture';break;}
   if(others.some(o=>inOBB(o,x,y))){hit='item';break;}}
  out.push({n,sx,sy,ex:sx+dx*d,ey:sy+dy*d,d,hit});}
 return out;}
