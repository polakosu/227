"use strict";
/* ============ geometry of the apartment (cm, origin = top-left inner corner of the living room) ============ */
const ROOMS=[
 {id:'liv',n:'Séjour / Cuisine',path:'M0 0H426V305H554V392H479V567H0Z',rects:[[0,0,426,305],[0,305,479,567],[479,305,554,392]],fill:'#fbfaf4',lab:[262,22]},
 {id:'log',n:'Loggia',path:'M10 -167H330V-32H10Z',rects:[[10,-167,330,-32]],fill:'#e7efe2',lab:[170,-100]},
 {id:'ch2',n:'Chambre 2',path:'M436 -155H679V295H436Z',rects:[[436,-155,679,295]],fill:'#f5f8fc',lab:[560,268]},
 {id:'ch1',n:'Chambre 1',path:'M689 -155H985V295H689Z',rects:[[689,-155,985,295]],fill:'#f5f8fc',lab:[860,270]},
 {id:'hal',n:'Dégagement',path:'M554 305H762V430H554Z',rects:[[554,305,762,430]],fill:'#f7f7f5',lab:[660,370]},
 {id:'wc',n:'WC',path:'M617 435H762V567H617Z',rects:[[617,435,762,567]],fill:'#eef6f8',lab:[700,470]},
 {id:'sdb',n:'SDB',path:'M772 305H985V567H772Z',rects:[[772,305,985,567]],fill:'#eef6f8',lab:[880,440]}
];
const WALK=ROOMS.flatMap(r=>r.rects);
const CLOSETS=[[361,-155,426,0,'PL wardrobe','y1'],[489,435,554,567,'PL wardrobe','y0'],[555,435,617,567,'PL wardrobe','y0']];
const FIXED=[ // non-movable fixtures [x0,y0,x1,y1]
 {n:'Kitchen run',x0:2,y0:507,x1:292,y1:567},{n:'Bath',x0:772,y0:497,x1:942,y1:567},
 {n:'Toilet',x0:640,y0:502,x1:680,y1:567},{n:'Basin',x0:930,y0:405,x1:985,y1:460}
];
// ---- paintable wall faces: every inside face of every room + the outside of the building ----
function parsePath(d){const t=d.match(/[MHVZ]|-?\d+(?:\.\d+)?/g),p=[];let i=0,x=0,y=0;while(i<t.length){const c=t[i++];if(c==='M'){x=+t[i++];y=+t[i++];p.push([x,y]);}else if(c==='H'){x=+t[i++];p.push([x,y]);}else if(c==='V'){y=+t[i++];p.push([x,y]);}}return p;}
const FACES=[];
ROOMS.forEach(r=>{const p=parsePath(r.path),inR=(x,y)=>r.rects.some(q=>x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]),cnt={},list=[];
 for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length];if(a[0]===b[0]&&a[1]===b[1])continue;
  const hor=a[1]===b[1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;let nx=0,ny=0;
  if(hor)ny=inR(mx,my+1)?1:-1;else nx=inR(mx+1,my)?1:-1;
  const dir=hor?(ny>0?'top wall':'bottom wall'):(nx>0?'left wall':'right wall');cnt[dir]=(cnt[dir]||0)+1;
  list.push({id:r.id+':'+k,room:r.id,rn:r.n,x1:a[0],y1:a[1],x2:b[0],y2:b[1],nx,ny,dir,h:(r.id==='log'&&hor&&ny>0)?110:0});}
 const seen={};for(const f of list){seen[f.dir]=(seen[f.dir]||0)+1;f.n=r.n+' – '+f.dir+(cnt[f.dir]>1?' ('+seen[f.dir]+')':'');FACES.push(f);}});
const EXT=[
 {id:'x:N1',room:'x',n:'Outside – top (loggia)',x1:-20,y1:-177,x2:340,y2:-177,nx:0,ny:-1,h:110},
 {id:'x:N2',room:'x',n:'Outside – top',x1:340,y1:-177,x2:1000,y2:-177,nx:0,ny:-1,h:0},
 {id:'x:E',room:'x',n:'Outside – right',x1:1000,y1:-177,x2:1000,y2:577,nx:1,ny:0,h:0},
 {id:'x:S',room:'x',n:'Outside – bottom (entrance side)',x1:1000,y1:577,x2:-20,y2:577,nx:0,ny:1,h:0},
 {id:'x:W',room:'x',n:'Outside – left',x1:-20,y1:577,x2:-20,y2:-177,nx:-1,ny:0,h:0}];
const ALLFACES=[...FACES,...EXT];
const faceById=id=>ALLFACES.find(f=>f.id===id);
const wcol=id=>(S.o.wallc&&S.o.wallc[id])||(id[0]==='x'?'#d9d6cf':'#ece9e2');
const FIX=FIXED.concat(CLOSETS.map(c=>({n:'Closet',x0:c[0],y0:c[1],x1:c[2],y1:c[3]})));
const DOORS=[ // hinge, radius, closed-leaf angle a0 (deg, y down), sweep sign, opening rect, name
 {n:'Entry door',hx:440,hy:567,r:88,a0:180,sg:1,op:[355,567,440,577]},
 {n:'Loggia door (leaf 1)',glass:1,hx:154,hy:0,r:40,a0:0,sg:1,op:[154,-32,272,0]},
 {n:'Loggia door (leaf 2)',g:'Loggia door (leaf 1)',glass:1,hx:272,hy:0,r:78,a0:180,sg:-1,op:[272,0,272,0]},
 {n:'Chambre 2 door',hx:667,hy:295,r:90,a0:180,sg:1,op:[577,295,667,305]},
 {n:'Chambre 1 door',hx:691,hy:300,r:75,a0:0,sg:-1,op:[689,295,764,305]},
 {n:'Hall door',hx:554,hy:306,r:85,a0:90,sg:1,op:[549,306,559,391]},
 {n:'WC door',oa:28,hx:762,hy:430,r:90,a0:180,sg:1,op:[672,430,762,435]},
 {n:'SDB door',oa:26,hx:767,hy:421,r:88,a0:270,sg:-1,op:[762,333,772,421]}
];
const defWin=()=>[ // adjustable windows: x0..x1 slide along the wall within lim
 {id:1,n:'Chambre 2 window',x0:445,x1:575,y0:-165,y1:-155,lim:[436,679],sill:55,hgt:150},
 {id:2,n:'Chambre 1 window',x0:725,x1:865,y0:-165,y1:-155,lim:[689,985],sill:55,hgt:150},
 {id:3,n:'Living glazing',x0:70,x1:160,y0:-32,y1:0,lim:[10,358],sill:0,hgt:210}];
// ---- wardrobes: per-wardrobe door side (N/E/S/W) and swing (out/in), editable in the right panel ----
const WD_DEF=['E','W','N'],WSIDES={N:'Top edge',E:'Right edge',S:'Bottom edge',W:'Left edge'};
const wside=i=>(S.o.wcfg&&S.o.wcfg[i]&&S.o.wcfg[i].side)||WD_DEF[i];
const wswing=i=>(S.o.wcfg&&S.o.wcfg[i]&&S.o.wcfg[i].swing)||'out';
function wgeom(i){
 const c=CLOSETS[i],sd=wside(i);let ax,ay,ux,uy,nx,ny,len,dep;
 if(sd==='S'){ax=c[0];ay=c[3];ux=1;uy=0;nx=0;ny=1;len=c[2]-c[0];dep=c[3]-c[1];}
 else if(sd==='N'){ax=c[2];ay=c[1];ux=-1;uy=0;nx=0;ny=-1;len=c[2]-c[0];dep=c[3]-c[1];}
 else if(sd==='E'){ax=c[2];ay=c[3];ux=0;uy=-1;nx=1;ny=0;len=c[3]-c[1];dep=c[2]-c[0];}
 else{ax=c[0];ay=c[1];ux=0;uy=1;nx=-1;ny=0;len=c[3]-c[1];dep=c[2]-c[0];}
 // wall thickness between the wardrobe edge and the first room (0 if it opens straight onto a room)
 const mx=ax+ux*len/2,my=ay+uy*len/2;let dist=null;
 for(let k=0;k<=20;k++){if(walk(mx+nx*(k+.5),my+ny*(k+.5),0)){dist=k;break;}}
 return{i,c,sd,ax,ay,ux,uy,nx,ny,len,dep,dist:dist===null?0:dist,blocked:dist===null};}
function wdoors(){
 return CLOSETS.flatMap((c,i)=>{const g=wgeom(i),s2=wswing(i)==='out'?1:-1,r=g.len/2;
  const hx=g.ax+g.nx*g.dist,hy=g.ay+g.ny*g.dist,bx=hx+g.ux*g.len,by=hy+g.uy*g.len;
  const a0A=Math.atan2(g.uy,g.ux)*180/Math.PI,open=Math.atan2(s2*g.ny,s2*g.nx)*180/Math.PI;
  const sg=(a0,t)=>Math.sign(((t-a0+540)%360+360)%360-180)||1;
  const op=g.dist>0?[Math.min(g.ax,g.ax+g.ux*g.len)+(g.nx?0:0),0,0,0]:null;
  let rect=null;if(g.dist>0){const xs=[g.ax,g.ax+g.ux*g.len,g.ax+g.nx*g.dist,g.ax+g.ux*g.len+g.nx*g.dist],ys=[g.ay,g.ay+g.uy*g.len,g.ay+g.ny*g.dist,g.ay+g.uy*g.len+g.ny*g.dist];rect=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];}
  return[{n:'Wardrobe doors',hx,hy,r,a0:a0A,sg:sg(a0A,open),op:rect},{n:'Wardrobe doors',hx:bx,hy:by,r,a0:a0A+180,sg:sg(a0A+180,open),op:rect}];});}
const BLUE=[292,411,349,567];
const BOUNDS={x0:-40,y0:-205,x1:1110,y1:640};
