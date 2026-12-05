"use strict";
/* ============ toolbar ============ */
const DRAWTOOLS=['pen','line','rect','ellipse'];
const DP={color:'#e11d48',sw:3,fill:false};
function setTool(t){S.tool=t;S.pend=null;S.draft=null;document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));svg.style.cursor=t==='select'?'default':'crosshair';
 if(t==='measure')toast('Measure: click two points (snaps to corners)');
 else if(t==='text')toast('Click where the text should go');
 else if(DRAWTOOLS.includes(t))toast('Drag to draw · Shift constrains · Esc cancels · then move/rotate with Select');
 renderDyn();}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
$('#dp-color').oninput=e=>DP.color=e.target.value;$('#dp-w').onchange=e=>DP.sw=+e.target.value;$('#dp-fill').onchange=e=>DP.fill=e.target.checked;
$('#b-cleard').onclick=()=>{if(S.items.some(i=>i.kind==='draw')&&confirm('Remove all drawings?')){S.items=S.items.filter(i=>i.kind!=='draw');S.sel=null;buildInspector();commit();render();}};
$('#t-clearm').onclick=()=>{S.meas=[];S.pend=null;renderDyn();};
$('#b-undo').onclick=undo;$('#b-redo').onclick=redo;
$('#b-zin').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(1.25,r.left+r.width/2,r.top+r.height/2);};
$('#b-zout').onclick=()=>{const r=svg.getBoundingClientRect();zoomAt(.8,r.left+r.width/2,r.top+r.height/2);};
$('#b-fit').onclick=fit;
for(const[id,key]of OPT_BOXES)
 $('#'+id).onchange=e=>{S.o[key]=e.target.checked;save();renderPlan();renderDyn();};
$('#o-units').onchange=e=>{S.o.units=e.target.value;save();renderPlan();renderDyn();buildCatalog();};
$('#b-layout').onchange=e=>{const v=e.target.value;e.target.value='';if(!v)return;if(!confirm(v==='feng'?'Rearrange Chambre 1 only? Everything in that room is replaced; other rooms stay. (Undo works for furniture)':'Replace the current furniture with this layout? (Undo works)'))return;if(v==='feng')fengChambre1();else S.items=v==='gaming'?gamingRoom():starter();S.sel=S.selWin=null;S.sels=[];buildInspector();commit();render();toast('Layout loaded');};
$('#b-reset').onclick=()=>{if(confirm('Reset to the starter layout? This clears your current arrangement.')){S.items=starter();S.windows=defWin();S.sel=S.selWin=null;S.sels=[];renderPlan();buildInspector();commit();render();}};
$('#b-empty').onclick=()=>{if(confirm('Remove all furniture? (drawings stay)')){S.items=S.items.filter(i=>i.kind==='draw');S.sel=null;buildInspector();commit();render();}};
$('#b-export').onclick=()=>download(new Blob([JSON.stringify(layoutState(),null,1)],{type:'application/json'}),'floorplan-layout.json');
$('#b-import').onclick=()=>$('#f-import').click();
$('#f-import').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{applyLayout(JSON.parse(await f.text()));toast('Layout loaded');}catch(_){toast('Not a valid layout file');}e.target.value='';};
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
$('#b-png').onclick=()=>{
 const prevSel=S.sel;S.sel=null;renderDyn();
 const c=svg.cloneNode(true);const W=2400,H=Math.round(W*(BOUNDS.y1-BOUNDS.y0)/(BOUNDS.x1-BOUNDS.x0));
 c.setAttribute('viewBox',`${BOUNDS.x0} ${BOUNDS.y0} ${BOUNDS.x1-BOUNDS.x0} ${BOUNDS.y1-BOUNDS.y0}`);c.setAttribute('width',W);c.setAttribute('height',H);
 c.insertAdjacentHTML('afterbegin',`<rect x="${BOUNDS.x0}" y="${BOUNDS.y0}" width="${BOUNDS.x1-BOUNDS.x0}" height="${BOUNDS.y1-BOUNDS.y0}" fill="#fff"/>`);
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c));
 const img=new Image();img.onload=()=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(img,0,0);cv.toBlob(b=>download(b,'floorplan.png'));};img.src=url;
 S.sel=prevSel;renderDyn();};
