"use strict";
/* ============ items ============ */
function drawSVG(it){
 const hw=it.w/2,hd=it.d/2,c=it.color,sw=it.sw||3;
 const st=`stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"`;
 const hs=`stroke="transparent" stroke-width="14" vector-effect="non-scaling-stroke" fill="none" pointer-events="stroke"`;
 let body='';
 if(it.shape==='text'){
  body=`<rect x="${-hw}" y="${-hd}" width="${it.w}" height="${it.d}" fill="transparent"/><text font-size="${it.d*.8}" textLength="${it.w}" lengthAdjust="spacingAndGlyphs" text-anchor="middle" dominant-baseline="central" fill="${c}" font-weight="600" style="pointer-events:none">${esc(it.name)}</text>`;
 }else{
  const t=it.shape==='rect'?'rect':it.shape==='ellipse'?'ellipse':'polyline';
  const geo=t==='rect'?`x="${-hw}" y="${-hd}" width="${it.w}" height="${it.d}"`:t==='ellipse'?`rx="${hw}" ry="${hd}"`:`points="${it.pts.map(p=>r1(p[0]*it.w)+','+r1(p[1]*it.d)).join(' ')}"`;
  const closed=t!=='polyline',filled=closed&&it.fill;
  body=`<${t} ${geo} ${filled?`fill="${c}" fill-opacity=".25"`:'fill="none"'} ${st}/>`+(filled?'':`<${t} ${geo} ${hs}/>`);
 }
 return `<g class="it" data-id="${it.id}" transform="translate(${it.x} ${it.y}) rotate(${it.rot})" style="cursor:${it.locked?'not-allowed':'move'}"><title>${esc(it.name)}</title>${body}</g>`;}

function itemSVG(it,warn){
 if(it.kind==='draw')return drawSVG(it);
 const w=it.w,d=it.d,hw=w/2,hd=d/2,c=it.color;
 const stk=warn.wall?'#d92d20':'#3b4048',sw=warn.wall?2.2:1.2;
 const dark='rgba(0,0,0,.14)';
 let b='';
 if(it.kind==='screen'){const n=Math.max(2,Math.round(w/36.7)),pts=[];for(let i=0;i<=n;i++)pts.push((-hw+i*w/n)+','+(i%2?hd:-hd));const pl=pts.join(' ');
  b=`<polyline points="${pl}" fill="none" stroke="transparent" stroke-width="14" vector-effect="non-scaling-stroke"/><polyline points="${pl}" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="miter" vector-effect="non-scaling-stroke"/><polyline points="${pl}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="miter" vector-effect="non-scaling-stroke"/>`;}
 else if(it.kind==='arclamp'){const r=Math.min(hd,22),bx=-hw+r,sx=hw-hd;b=`<path d="M${bx} 0Q${(bx+sx)/2} ${-hd*1.1} ${sx} 0" fill="none" stroke="#111" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M${bx} 0Q${(bx+sx)/2} ${-hd*1.1} ${sx} 0" fill="none" stroke="transparent" stroke-width="14" vector-effect="non-scaling-stroke"/><circle cx="${bx}" cy="0" r="${r}" fill="${c}" stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><circle cx="${sx}" cy="0" r="${hd}" fill="#f6ecd0" fill-opacity=".85" stroke="${stk}" stroke-width="${sw}" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>`;}
 else if(isRound(it))b=`<ellipse rx="${hw}" ry="${hd}" fill="${c}" ${it.kind==='rug'?'fill-opacity=".55" stroke-dasharray="5 3"':''} stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/>`;
 else{
  const rxv=it.kind==='bean'?Math.min(w,d)*.45:it.kind==='rug'?2:3;
  b=`<rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${rxv}" fill="${c}" ${it.kind==='rug'?'fill-opacity=".55" stroke-dasharray="5 3"':''} stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/>`;
  if(it.kind==='bed'){const pw=w>=120?w/2-6:w-10,pil=w>=120?[-w/4,w/4]:[0];b+=pil.map(px=>`<rect x="${px-pw/2}" y="${-hd+5}" width="${pw}" height="${Math.min(30,d*.16)}" rx="4" fill="#fff" fill-opacity=".75" stroke="${stk}" stroke-width=".8" vector-effect="non-scaling-stroke"/>`).join('')+`<line x1="${-hw}" y1="${-hd+d*.32}" x2="${hw}" y2="${-hd+d*.32}" stroke="${stk}" stroke-width=".8" stroke-opacity=".6" vector-effect="non-scaling-stroke"/>`;}
  if(it.kind==='sofa'){const bk=d*.24,ar=Math.min(w*.12,18);b+=`<rect x="${-hw}" y="${-hd}" width="${w}" height="${bk}" rx="3" fill="${dark}"/><rect x="${-hw}" y="${-hd}" width="${ar}" height="${d}" rx="3" fill="${dark}"/><rect x="${hw-ar}" y="${-hd}" width="${ar}" height="${d}" rx="3" fill="${dark}"/>`;}
  if(it.kind==='chair')b+=`<rect x="${-hw}" y="${-hd}" width="${w}" height="${d*.22}" rx="2" fill="${dark}"/>`;
  if(it.kind==='chair'&&(it.key==='ochair'||it.key==='gchair')){const R=Math.min(w,d)*.44,aw=Math.max(4,w*.09);let st='';
   for(let i=0;i<5;i++){const a=i*72*Math.PI/180+Math.PI/10,x=Math.cos(a)*R,y=Math.sin(a)*R;st+=`<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="#111" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="${x}" cy="${y}" r="2.6" fill="#111"/>`;}
   b+=st+`<rect x="${-hw-aw*.3}" y="${-d*.05}" width="${aw}" height="${d*.46}" rx="2" fill="#111" fill-opacity=".85"/><rect x="${hw-aw*.7}" y="${-d*.05}" width="${aw}" height="${d*.46}" rx="2" fill="#111" fill-opacity=".85"/>`;}
  if(it.kind==='kallax'){const cn=it.cols||Math.max(1,Math.round((w-7)/35));b+=`<rect x="${-hw+3.5}" y="${-hd+3.5}" width="${w-7}" height="${d-7}" fill="none" stroke="${stk}" stroke-width=".8" vector-effect="non-scaling-stroke"/>`;for(let i=1;i<cn;i++){const x=-hw+3.5+i*(w-7)/cn;b+=`<line x1="${x}" y1="${-hd+3.5}" x2="${x}" y2="${hd-3.5}" stroke="${stk}" stroke-width=".8" vector-effect="non-scaling-stroke"/>`;}}
  if(it.kind==='monitor')b+=`<ellipse cx="0" cy="${-hd*.35}" rx="${w*.16}" ry="${d*.2}" fill="#2b2f38"/><line x1="${-hw+1.5}" y1="${hd-1.5}" x2="${hw-1.5}" y2="${hd-1.5}" stroke="#4a90ff" stroke-width="2.4" vector-effect="non-scaling-stroke"/>`;
  if(it.kind==='kbd'){let k='';for(let r=1;r<5;r++)k+=`<line x1="${-hw+1.5}" y1="${-hd+r*d/5}" x2="${hw-1.5}" y2="${-hd+r*d/5}" stroke="#6b7280" stroke-width=".8" stroke-dasharray="1.8 1" vector-effect="non-scaling-stroke"/>`;b+=k;}
  if(it.kind==='mouse')b=`<rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${Math.min(w,d)*.45}" fill="${c}" stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><line x1="0" y1="${-hd}" x2="0" y2="${-hd*.2}" stroke="#6b7280" stroke-width=".8" vector-effect="non-scaling-stroke"/>`;
  if(it.kind==='mat')b=`<rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="4" fill="${c}" fill-opacity=".75" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 2" vector-effect="non-scaling-stroke"/>`;
  if(it.kind==='hset')b=`<circle r="${Math.min(hw,hd)}" fill="${c}" stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><path d="M${-hw*.7} 0A${hw*.7} ${hd*.7} 0 0 1 ${hw*.7} 0" fill="none" stroke="#9aa3ad" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  if(it.kind==='ctrl')b=`<rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" rx="${d*.4}" fill="${c}" stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><circle cx="${-hw*.45}" cy="${-hd*.1}" r="${d*.14}" fill="#555"/><circle cx="${hw*.2}" cy="${hd*.2}" r="${d*.14}" fill="#555"/>`;
  if(it.kind==='console')b+=`<line x1="${-hw}" y1="${hd-.8}" x2="${hw}" y2="${hd-.8}" stroke="#4a90ff" stroke-width="2.4" vector-effect="non-scaling-stroke"/><rect x="${-hw*.45}" y="${-hd}" width="${hw*.9}" height="${d}" fill="#15161a" fill-opacity=".85"/>`;
  if(it.kind==='spk')b+=`<circle cx="0" cy="${hd*.1}" r="${Math.min(w,d)*.3}" fill="#0b0b0d"/>`;
  if(it.kind==='sbar'){let k='';for(let i=1;i<14;i++)k+=`<line x1="${-hw+i*w/14}" y1="${-hd+1}" x2="${-hw+i*w/14}" y2="${hd-1}" stroke="#555" stroke-width=".6" vector-effect="non-scaling-stroke"/>`;b+=k;}
  if(it.kind==='mic')b=`<circle cx="${-hw*.8}" cy="0" r="${Math.min(hd,5)}" fill="${c}" stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><line x1="${-hw*.8}" y1="0" x2="${hw*.7}" y2="0" stroke="#2a2d36" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="${hw*.7}" cy="0" r="${Math.min(hd,4)}" fill="#2a2d36"/>`;
  if(it.kind==='dlamp')b=`<circle cx="${-hw*.3}" cy="${hd*.2}" r="${Math.min(w,d)*.3}" fill="${c}" stroke="${stk}" stroke-width="${sw}" vector-effect="non-scaling-stroke"/><line x1="${-hw*.3}" y1="${hd*.2}" x2="${hw*.4}" y2="${-hd*.4}" stroke="#2a2d36" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="${hw*.4}" cy="${-hd*.4}" r="${Math.min(w,d)*.22}" fill="#ffd98a"/>`;
  if(it.kind==='laptop')b+=`<rect x="${-hw}" y="${-hd}" width="${w}" height="${d*.1}" fill="#14161b"/><rect x="${-hw*.8}" y="${-hd*.2}" width="${w*.8}" height="${d*.45}" rx="1.5" fill="#30333c"/>`;
  if(it.kind==='webc')b+=`<circle cx="0" cy="${hd*.1}" r="${Math.min(w,d)*.28}" fill="#4a90ff"/>`;
  if(it.kind==='bean')b+=`<ellipse rx="${w*.28}" ry="${d*.28}" fill="#fff" fill-opacity=".22"/>`;
  if(it.kind==='led')b=`<rect x="${-hw-1}" y="${-hd-1}" width="${w+2}" height="${d+2}" fill="none" stroke="${c}" stroke-opacity=".3" stroke-width="10" stroke-linecap="round" vector-effect="non-scaling-stroke"/><rect x="${-hw}" y="${-hd}" width="${w}" height="${d}" fill="${c}" stroke="${stk}" stroke-width=".8" vector-effect="non-scaling-stroke"/>`;
 }
 // back-edge marker (thick top edge)
 if(!['rug','round','bean','led','arclamp','screen','monitor','kbd','mouse','mat','hset','ctrl','console','spk','sbar','mic','dlamp','laptop','webc'].includes(it.kind))b+=`<line x1="${-hw}" y1="${-hd}" x2="${hw}" y2="${-hd}" stroke="${stk}" stroke-width="3" vector-effect="non-scaling-stroke"/>`;
 // outline for overlap/door warnings
 let wr='';
 if(warn.over.length||warn.doors.length)wr=`<rect x="${-hw-1}" y="${-hd-1}" width="${w+2}" height="${d+2}" fill="none" stroke="${warn.over.length?'#f79009':'#2563eb'}" stroke-width="2" stroke-dasharray="5 3" vector-effect="non-scaling-stroke"/>`;
 // label (kept upright, only if it fits the bounding box)
 const ab=aabb({...it,x:0,y:0}),bw=ab.x1-ab.x0,bh=ab.y1-ab.y0;let fs=Math.max(7,Math.min(13,Math.min(bw,bh)*.3));
 let lab='';const tw=it.name.length*fs*.56;
 if(tw<=bw*.94&&fs+2<=bh)lab=`<text transform="rotate(${-it.rot})" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" fill="#1f2328" fill-opacity=".85" style="pointer-events:none">${esc(it.name)}</text>`;
 return `<g class="it" data-id="${it.id}" transform="translate(${it.x} ${it.y}) rotate(${it.rot})" style="cursor:${it.locked?'not-allowed':'move'}"><title>${esc(it.name)} — ${fmt(it.w,1)} × ${fmt(it.d,1)}</title>${b}${wr}${lab}${it.locked?`<text x="${hw-3}" y="${-hd+10}" font-size="9" text-anchor="end" style="pointer-events:none">🔒</text>`:''}</g>`;}

function renderDyn(){
 let h='';const W={};
 for(const it of S.items)W[it.id]=warnings(it);
 const rank=i=>i.kind==='rug'?-1:i.kind==='mat'?itemZ(i)-.1:i.kind==='draw'?1e6:itemZ(i);
 const order=[...S.items].sort((a,b)=>rank(a)-rank(b));
 for(const it of order)h+=itemSVG(it,W[it.id]);
 const sel=S.items.find(i=>i.id===S.sel);
 if(sel&&S.tool==='select'){
  const k=V.k,hs=HS/k;
  for(const c of (sel.kind==='draw'?[]:clearance(sel))){if(c.d<1||c.d>=1000)continue;
   const col=c.hit==='wall'?'#2563eb':'#e8590c',mx=(c.sx+c.ex)/2,my=(c.sy+c.ey)/2;
   h+=ln(c.sx,c.sy,c.ex,c.ey,col,1.4,'4 3')+`<text x="${mx}" y="${my}" font-size="${11}" font-weight="600" text-anchor="middle" dominant-baseline="middle" fill="${col}" ${halo} stroke-width="4">${fmt(c.d)}</text>`;}
  const hw=sel.w/2,hd=sel.d/2;let hl=`<rect x="${-hw}" y="${-hd}" width="${sel.w}" height="${sel.d}" fill="none" stroke="#2563eb" stroke-width="2" vector-effect="non-scaling-stroke" style="pointer-events:none"/>`;
  if(!sel.locked){
   const H=isRound(sel)?[['nw',-1,-1],['ne',1,-1],['se',1,1],['sw',-1,1]]:[['nw',-1,-1],['n',0,-1],['ne',1,-1],['e',1,0],['se',1,1],['s',0,1],['sw',-1,1],['w',-1,0]];
   const cur={nw:'nwse',se:'nwse',ne:'nesw',sw:'nesw',n:'ns',s:'ns',e:'ew',w:'ew'};
   for(const[n,sx,sy]of H)hl+=`<rect data-h="${n}" x="${sx*hw-hs/2}" y="${sy*hd-hs/2}" width="${hs}" height="${hs}" fill="#fff" stroke="#2563eb" stroke-width="1.5" vector-effect="non-scaling-stroke" style="cursor:${cur[n]}-resize"/>`;
   const ry=-hd-28/k;hl+=ln(0,-hd,0,ry,'#2563eb',1.2)+`<circle data-h="rot" cx="0" cy="${ry}" r="${hs*.75}" fill="#2563eb" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke" style="cursor:grab"/>`;}
  h+=`<g transform="translate(${sel.x} ${sel.y}) rotate(${sel.rot})">${hl}</g>`;
  // size labels
  const cs=Math.cos(rad(sel.rot)),sn=Math.sin(rad(sel.rot)),off=16/k;
  const wx=sel.x+(0*cs-(hd+off)*sn)*-1*-1,wy=0; // placeholder (replaced below)
  const P=(lx,ly)=>[sel.x+lx*cs-ly*sn,sel.y+lx*sn+ly*cs];
  const a=P(0,hd+off),b=P(hw+off,0);
  const tb=(p,t)=>`<text x="${p[0]}" y="${p[1]}" font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="#2563eb" ${halo} stroke-width="4">${t}</text>`;
  h+=tb(a,fmt(sel.w))+tb(b,fmt(sel.d));
 }
 // measurements
 const mcol='#c026d3';
 const drawM=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return ln(a[0],a[1],b[0],b[1],mcol,2)+`<circle cx="${a[0]}" cy="${a[1]}" r="${3.5/V.k}" fill="${mcol}"/><circle cx="${b[0]}" cy="${b[1]}" r="${3.5/V.k}" fill="${mcol}"/><text x="${(a[0]+b[0])/2}" y="${(a[1]+b[1])/2-6/V.k}" font-size="${12}" font-weight="700" text-anchor="middle" fill="${mcol}" ${halo} stroke-width="4">${fmt(L,1)}</text>`;};
 for(const m of S.meas)h+=drawM(m[0],m[1]);
 if(S.pend)h+=drawM(S.pend,S.pend.cur||S.pend);
 if(S.draft){const d=S.draft,c=DP.color,st=`stroke="${c}" stroke-width="${DP.sw}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="${DP.fill&&d.shape!=='pen'&&d.shape!=='line'?c:'none'}" fill-opacity=".25"`;
  const a=d.a,b=d.cur||a,x0=Math.min(a[0],b[0]),y0=Math.min(a[1],b[1]),ww=Math.abs(b[0]-a[0]),hh=Math.abs(b[1]-a[1]);
  if(d.shape==='pen')h+=`<polyline points="${d.pts.map(p=>p[0]+','+p[1]).join(' ')}" ${st}/>`;
  else if(d.shape==='line')h+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" ${st}/><text x="${(a[0]+b[0])/2}" y="${(a[1]+b[1])/2-6/V.k}" font-size="12" font-weight="700" text-anchor="middle" fill="${c}" ${halo} stroke-width="4">${fmt(Math.hypot(b[0]-a[0],b[1]-a[1]),1)}</text>`;
  else{h+=(d.shape==='rect'?`<rect x="${x0}" y="${y0}" width="${ww}" height="${hh}" ${st}/>`:`<ellipse cx="${x0+ww/2}" cy="${y0+hh/2}" rx="${ww/2}" ry="${hh/2}" ${st}/>`)+`<text x="${x0+ww/2}" y="${y0-6/V.k}" font-size="12" font-weight="700" text-anchor="middle" fill="${c}" ${halo} stroke-width="4">${fmt(ww)} × ${fmt(hh)}</text>`;}}
 gDyn.innerHTML=h;
 const grp=group();
 if(S.selFace){const f=faceById(S.selFace);if(f)h+=ln(f.x1+f.nx*2.5,f.y1+f.ny*2.5,f.x2+f.nx*2.5,f.y2+f.ny*2.5,'#2563eb',7,'6 4').replace('<line','<line style="pointer-events:none"');}
 if(S.selWard!=null){const c=CLOSETS[S.selWard];h+=`<rect x="${c[0]}" y="${c[1]}" width="${c[2]-c[0]}" height="${c[3]-c[1]}" fill="none" stroke="#2563eb" stroke-width="2.5" vector-effect="non-scaling-stroke" style="pointer-events:none"/>`;}
 for(const g of grp)h+=`<g transform="translate(${g.x} ${g.y}) rotate(${g.rot})" style="pointer-events:none"><rect x="${-g.w/2}" y="${-g.d/2}" width="${g.w}" height="${g.d}" fill="#2563eb" fill-opacity=".08" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 3" vector-effect="non-scaling-stroke"/></g>`;
 if(S.marq){const m=S.marq;h+=`<rect x="${Math.min(m.x0,m.x1)}" y="${Math.min(m.y0,m.y1)}" width="${Math.abs(m.x1-m.x0)}" height="${Math.abs(m.y1-m.y0)}" fill="#2563eb" fill-opacity=".08" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`;}
 const sw=selWin();
 if(sw&&S.tool==='select'){const k=V.k,hs=HS/k,cy=(sw.y0+sw.y1)/2;
  h+=`<rect x="${sw.x0}" y="${sw.y0-3}" width="${sw.x1-sw.x0}" height="${sw.y1-sw.y0+6}" fill="none" stroke="#2563eb" stroke-width="2" vector-effect="non-scaling-stroke" style="pointer-events:none"/>`
   +[['a',sw.x0],['b',sw.x1]].map(([n,x])=>`<rect data-wh="${n}" x="${x-hs/2}" y="${cy-hs/2}" width="${hs}" height="${hs}" fill="#fff" stroke="#2563eb" stroke-width="1.5" vector-effect="non-scaling-stroke" style="cursor:ew-resize"/>`).join('')
   +`<text x="${(sw.x0+sw.x1)/2}" y="${sw.y0-10/k}" font-size="11" font-weight="700" text-anchor="middle" fill="#2563eb" ${halo} stroke-width="4">${fmt(sw.x1-sw.x0)}</text>`;}
 gDyn.innerHTML=h;
 updateInspector(sel,sel?W[sel.id]:null);updateWinInspector(sw);updateMulti(grp);updateWard();updateWall();
 if(typeof on3!=='undefined'&&on3)sync3D();
}
