"use strict";
/* ============ static plan drawing ============ */
const ln=(x1,y1,x2,y2,c='#8a93a0',w=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} vector-effect="non-scaling-stroke"/>`;
const halo=`paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round"`;
function dimH(x1,x2,y,lab){const L=lab??fmt(x2-x1);return ln(x1,y,x2,y)+ln(x1,y-4,x1,y+4)+ln(x2,y-4,x2,y+4)+`<text x="${(x1+x2)/2}" y="${y-4}" font-size="10" text-anchor="middle" fill="#59616d" ${halo}>${L}</text>`;}
function dimV(y1,y2,x,lab){const L=lab??fmt(y2-y1),cy=(y1+y2)/2;return ln(x,y1,x,y2)+ln(x-4,y1,x+4,y1)+ln(x-4,y2,x+4,y2)+`<text transform="translate(${x-4} ${cy}) rotate(-90)" font-size="10" text-anchor="middle" fill="#59616d" ${halo}>${L}</text>`;}
function renderPlan(){
 if(typeof T3!=='undefined'&&T3)T3.sdirty=true;
 const o=S.o;let h=`<defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#b7bdc6" stroke-width="1.4"/></pattern>
 <clipPath id="clipRooms">${ROOMS.map(r=>`<path d="${r.path}"/>`).join('')}</clipPath></defs>`;
 h+=`<rect x="${BOUNDS.x0}" y="${BOUNDS.y0}" width="${BOUNDS.x1-BOUNDS.x0}" height="${BOUNDS.y1-BOUNDS.y0}" fill="#ffffff" opacity="0"/>`;
 // solid wall mass
 h+=`<path d="M-20 -177H1000V577H-20Z" fill="#3b4048"/>`;
 for(const r of ROOMS)h+=`<path d="${r.path}" fill="${r.fill}"/>`;
 if(o.gl){let g='';for(let x=-100;x<=1100;x+=50)g+=ln(x,-250,x,650,x%100===0?'#c6ccd4':'#dde1e6',x%100===0?.8:.6);for(let y=-250;y<=650;y+=50)g+=ln(-100,y,1100,y,y%100===0?'#c6ccd4':'#dde1e6',y%100===0?.8:.6);h+=`<g clip-path="url(#clipRooms)" opacity=".7">${g}</g>`;}
 // loggia tiles
 h+=`<g clip-path="url(#clipRooms)">`+[1,2,3,4,5,6,7].map(i=>ln(10+i*40,-167,10+i*40,-32,'#c9d6c2',.6)).join('')+`</g>`;
 CLOSETS.forEach((c,ci)=>h+=`<rect data-ward="${ci}" style="cursor:pointer" x="${c[0]}" y="${c[1]}" width="${c[2]-c[0]}" height="${c[3]-c[1]}" fill="url(#hatch)" stroke="#3b4048" stroke-width="1.2" vector-effect="non-scaling-stroke"/><text pointer-events="none" x="${(c[0]+c[2])/2}" y="${(c[1]+c[3])/2}" font-size="10" text-anchor="middle" fill="#59616d" ${halo}>${c[4]}</text><text pointer-events="none" x="${(c[0]+c[2])/2}" y="${(c[1]+c[3])/2+12}" font-size="9" text-anchor="middle" fill="#59616d" ${halo}>${fmt(c[2]-c[0])} × ${fmt(c[3]-c[1])}</text>`);
 // outlines
 for(const r of ROOMS)h+=`<path d="${r.path}" fill="none" stroke="#14171b" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
 // wall-face colours (coloured strip beside the wall) + clickable hit areas
 for(const f of ALLFACES){const col=S.o.wallc&&S.o.wallc[f.id],ox=f.nx*2.5,oy=f.ny*2.5,hx=f.nx*5,hy=f.ny*5;
  if(col)h+=ln(f.x1+ox,f.y1+oy,f.x2+ox,f.y2+oy,col,4);
  h+=`<line data-face="${f.id}" x1="${f.x1+hx}" y1="${f.y1+hy}" x2="${f.x2+hx}" y2="${f.y2+hy}" stroke="transparent" stroke-width="12" vector-effect="non-scaling-stroke" style="cursor:pointer"><title>${esc(f.n)} — click to colour</title></line>`;}
 // windows
 for(const w of S.windows)h+=`<g data-win="${w.id}" style="cursor:ew-resize"><rect x="${w.x0}" y="${w.y0}" width="${w.x1-w.x0}" height="${w.y1-w.y0}" fill="#bfe0f5" stroke="#14171b" stroke-width="1" vector-effect="non-scaling-stroke"/>`+(w.y1-w.y0>20?'':ln(w.x0,(w.y0+w.y1)/2,w.x1,(w.y0+w.y1)/2,'#3f7ea6',1))+`<rect x="${w.x0}" y="${w.y0-6}" width="${w.x1-w.x0}" height="${w.y1-w.y0+12}" fill="transparent"/><title>${esc(w.n)} — click to adjust</title></g>`;
 // doors
 for(const d of [...DOORS,...wdoors()]){const p=d.op;if(p)h+=`<rect x="${p[0]}" y="${p[1]}" width="${p[2]-p[0]}" height="${p[3]-p[1]}" fill="#fbfaf4" stroke="none"/>`;
  const a1=d.a0+d.sg*90,P0=[d.hx+d.r*Math.cos(rad(d.a0)),d.hy+d.r*Math.sin(rad(d.a0))],P1=[d.hx+d.r*Math.cos(rad(a1)),d.hy+d.r*Math.sin(rad(a1))];
  const di=DOORS.indexOf(d),dop=di>=0&&doorIsOpen(d),PO=[d.hx+d.r*Math.cos(rad(d.a0+d.sg*(d.oa||88))),d.hy+d.r*Math.sin(rad(d.a0+d.sg*(d.oa||88)))],PL=dop?PO:P0;if(!d.slide)h+=ln(d.hx,d.hy,PL[0],PL[1],'#14171b',2.2);
  if(o.doors&&!d.slide)h+=`<path d="M${d.hx} ${d.hy}L${P0[0]} ${P0[1]}A${d.r} ${d.r} 0 0 ${d.sg>0?1:0} ${P1[0]} ${P1[1]}Z" fill="#2563eb" fill-opacity=".07" stroke="#2563eb" stroke-opacity=".5" stroke-dasharray="4 3" vector-effect="non-scaling-stroke"/>`+ln(d.hx,d.hy,P1[0],P1[1],'#2563eb',1,'3 2');
  if(o.doors&&di>=0&&doorLeaf(d)){const tp=doorTip(d,dop);h+=`<circle data-door="${di}" cx="${tp[0]}" cy="${tp[1]}" r="6" fill="#fff" stroke="#2563eb" stroke-width="1.6" vector-effect="non-scaling-stroke" style="cursor:pointer"><title>${esc(d.n)} — click to open / close</title></circle>`;}}
 // fixtures
 const S1='stroke="#6b7280" stroke-width="1" vector-effect="non-scaling-stroke"';
 h+=`<rect x="2" y="507" width="290" height="60" fill="#dcd7ca" ${S1}/>`
  +`<rect x="72" y="516" width="116" height="40" rx="4" fill="#eef0f3" ${S1}/><rect x="77" y="521" width="50" height="30" rx="5" fill="#cfd5dc" ${S1}/><rect x="133" y="521" width="50" height="30" rx="5" fill="#cfd5dc" ${S1}/>`
  +`<rect x="232" y="512" width="56" height="50" rx="3" fill="#2d3239" ${S1}/>`+[[246,526],[274,526],[246,548],[274,548]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="8" fill="none" stroke="#9aa3ad" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`).join('')
  +`<text x="150" y="541" font-size="9" text-anchor="middle" fill="#59616d" transform="translate(0 20)">kitchen run</text>`
  +`<rect x="772" y="497" width="170" height="70" rx="6" fill="#f2f7fa" ${S1}/><rect x="780" y="505" width="154" height="54" rx="16" fill="#dcecf5" ${S1}/>`
  +`<rect x="645" y="552" width="30" height="15" rx="2" fill="#eef0f3" ${S1}/><ellipse cx="660" cy="528" rx="17" ry="25" fill="#f2f7fa" ${S1}/>`
  +`<rect x="930" y="405" width="55" height="55" rx="3" fill="#eef0f3" ${S1}/><circle cx="960" cy="432" r="17" fill="#dcecf5" ${S1}/>`;
 {const cx=1062,cy=-135,a=59*Math.PI/180,lx=cx+36*Math.sin(a),ly=cy-36*Math.cos(a);
  h+=`<g transform="translate(${cx} ${cy}) rotate(59)"><circle r="26" fill="#fff" fill-opacity=".85" stroke="#8a93a0" vector-effect="non-scaling-stroke"/><path d="M0 -24L6 0L0 -4L-6 0Z" fill="#14171b"/><path d="M0 24L6 0L0 4L-6 0Z" fill="#fff" stroke="#14171b" stroke-width=".8" vector-effect="non-scaling-stroke"/></g><text x="${lx}" y="${ly+4}" font-size="13" font-weight="700" text-anchor="middle" fill="#14171b" ${halo}>N</text><text x="${cx}" y="${cy+46}" font-size="8" text-anchor="middle" fill="#59616d" ${halo}>north (from the plan)</text>`;}
 // entry zone
 h+=`<rect x="324" y="341" width="116" height="226" fill="none" stroke="#9aa3ae" stroke-dasharray="6 4" vector-effect="non-scaling-stroke"/><text x="382" y="355" font-size="12" text-anchor="middle" fill="#9aa3ae" ${halo}>ENTRÉE</text>`;
 if(o.blue)h+=`<rect x="${BLUE[0]}" y="${BLUE[1]}" width="${BLUE[2]-BLUE[0]}" height="${BLUE[3]-BLUE[1]}" fill="#2563eb" fill-opacity=".08" stroke="#2563eb" stroke-width="2" stroke-dasharray="7 4" vector-effect="non-scaling-stroke"/><text transform="translate(${(BLUE[0]+BLUE[2])/2+4} ${(BLUE[1]+BLUE[3])/2}) rotate(-90)" font-size="9" text-anchor="middle" fill="#2563eb">marked zone ${fmt(BLUE[2]-BLUE[0])}×${fmt(BLUE[3]-BLUE[1])}</text>`;
 // dimension lines
 if(o.dims){let d='';
  d+=dimH(0,426,91)+dimH(436,679,91)+dimH(689,985,91)+dimV(-155,295,452)+dimV(-155,295,700)+dimV(0,567,100)+dimH(0,479,485)
   +dimH(548,760,336)+dimV(305,430,738)+dimH(617,762,456)+dimV(435,567,742)+dimV(305,567,805)+dimH(772,985,324)+dimH(10,330,-150)+dimV(-167,-32,22)+dimH(361,426,-100)+dimV(305,567,466);
  h+=`<g>${d}</g>`;}
 for(const r of ROOMS)h+=`<text x="${r.lab[0]}" y="${r.lab[1]}" font-size="12" font-weight="600" letter-spacing="1" text-anchor="middle" fill="#8b93a0" ${halo}>${r.n.toUpperCase()}</text>`;
 h+=ln(0,612,100,612,'#14171b',2)+ln(0,606,0,618,'#14171b',1.5)+ln(100,606,100,618,'#14171b',1.5)+`<text x="50" y="604" font-size="10" text-anchor="middle" fill="#59616d">${fmt(100,true)}</text>`;
 gPlan.innerHTML=h;}
